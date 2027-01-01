import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import type Stripe from "stripe";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json(
      { error: "Webhook no configurado (falta STRIPE_WEBHOOK_SECRET)" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Firma inválida";
    return NextResponse.json({ error: `Webhook error: ${message}` }, { status: 400 });
  }

  // Con métodos de pago aplazados (p. ej. adeudo SEPA) "completed" llega sin
  // cobrar; el cobro se confirma después con "async_payment_succeeded".
  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status !== "unpaid") await confirmOrder(session);
  }

  return NextResponse.json({ received: true });
}

async function confirmOrder(session: Stripe.Checkout.Session) {
  const order = await prisma.order.findUnique({
    where: { stripeSessionId: session.id },
    // Siempre en el mismo orden, para que dos pedidos con las mismas ediciones
    // no se bloqueen mutuamente.
    include: { items: { orderBy: { limitedEditionId: "asc" } } },
  });
  if (!order) return;

  const outOfStock = await prisma.$transaction(async (tx) => {
    // Se reclama el pedido antes de tocar las ediciones: si Stripe repite el
    // aviso, aunque sea a la vez, solo uno de los dos pasa de aquí.
    const claimed = await tx.order.updateMany({
      where: { id: order.id, status: { notIn: ["paid", "sin_stock"] } },
      data: {
        status: "paid",
        customerEmail: session.customer_details?.email ?? undefined,
      },
    });
    if (claimed.count === 0) return false;

    let missingUnits = false;
    for (const item of order.items) {
      if (!item.limitedEditionId) continue;

      // Bloquea la fila hasta el final de la transacción: otra compra de la
      // misma edición espera aquí y lee el soldUnits ya actualizado.
      await tx.$queryRaw`SELECT 1 FROM "LimitedEdition" WHERE "id" = ${item.limitedEditionId} FOR UPDATE`;
      const edition = await tx.limitedEdition.findUniqueOrThrow({
        where: { id: item.limitedEditionId },
      });

      const newSoldUnits = edition.soldUnits + item.quantity;
      if (newSoldUnits > edition.totalUnits) {
        // Otra compra se llevó la última unidad mientras se pagaba esta.
        // editionNumber a null señala la línea que hay que reembolsar.
        missingUnits = true;
        await tx.orderItem.update({
          where: { id: item.id },
          data: { editionNumber: null },
        });
        continue;
      }

      await tx.limitedEdition.update({
        where: { id: edition.id },
        data: {
          soldUnits: newSoldUnits,
          status: newSoldUnits >= edition.totalUnits ? "agotado" : edition.status,
        },
      });
      await tx.orderItem.update({
        where: { id: item.id },
        data: { editionNumber: edition.soldUnits + 1 },
      });
    }

    if (missingUnits) {
      await tx.order.update({ where: { id: order.id }, data: { status: "sin_stock" } });
    }
    return missingUnits;
  });

  if (outOfStock) {
    console.error(
      `Pedido ${order.id} cobrado sin unidades disponibles: hay que reembolsarlo en Stripe (sesión ${session.id})`
    );
  }
}
