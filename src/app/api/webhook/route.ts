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

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const order = await prisma.order.findUnique({
      where: { stripeSessionId: session.id },
      include: { items: true },
    });

    if (order && order.status !== "paid") {
      // Cada línea de edición limitada consume el siguiente rango de números
      // disponible; se hace dentro de una transacción para evitar que dos
      // compras simultáneas se lleven el mismo número.
      await prisma.$transaction(async (tx) => {
        for (const item of order.items) {
          if (!item.limitedEditionId) continue;

          const edition = await tx.limitedEdition.findUniqueOrThrow({
            where: { id: item.limitedEditionId },
          });

          const startNumber = edition.soldUnits + 1;
          const newSoldUnits = edition.soldUnits + item.quantity;

          await tx.limitedEdition.update({
            where: { id: edition.id },
            data: {
              soldUnits: newSoldUnits,
              status: newSoldUnits >= edition.totalUnits ? "agotado" : edition.status,
            },
          });

          await tx.orderItem.update({
            where: { id: item.id },
            data: { editionNumber: startNumber },
          });
        }

        await tx.order.update({
          where: { id: order.id },
          data: {
            status: "paid",
            customerEmail: session.customer_details?.email ?? undefined,
          },
        });
      });
    }
  }

  return NextResponse.json({ received: true });
}
