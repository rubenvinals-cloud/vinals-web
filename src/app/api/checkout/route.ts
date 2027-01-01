import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import type { CartItem } from "@/lib/types";

export async function POST(request: Request) {
  const body = await request.json();
  const items: CartItem[] = body.items ?? [];

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "El carrito está vacío" }, { status: 400 });
  }

  // Nunca confiamos en el precio/disponibilidad que llega del cliente:
  // se revalida cada línea contra la base de datos.
  const lineItems: {
    price_data: {
      currency: string;
      product_data: { name: string; description?: string };
      unit_amount: number;
    };
    quantity: number;
  }[] = [];

  const orderItemsData: {
    name: string;
    quantity: number;
    unitPriceCents: number;
    productId?: string;
    limitedEditionId?: string;
  }[] = [];

  // Unidades pedidas por edición, por si llega repetida en varias líneas
  const requestedUnits = new Map<string, number>();

  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      return NextResponse.json({ error: "Cantidad no válida" }, { status: 400 });
    }
    if (item.kind === "product") {
      const product = await prisma.product.findUnique({ where: { slug: item.slug } });
      if (!product || !product.active) {
        return NextResponse.json(
          { error: `El producto "${item.name}" ya no está disponible` },
          { status: 400 }
        );
      }
      lineItems.push({
        price_data: {
          currency: "eur",
          product_data: { name: product.name },
          unit_amount: product.priceCents,
        },
        quantity: item.quantity,
      });
      orderItemsData.push({
        name: product.name,
        quantity: item.quantity,
        unitPriceCents: product.priceCents,
        productId: product.id,
      });
    } else {
      const edition = await prisma.limitedEdition.findUnique({ where: { slug: item.slug } });
      if (!edition || edition.status !== "disponible") {
        return NextResponse.json(
          { error: `La edición "${item.name}" ya no está disponible` },
          { status: 400 }
        );
      }
      const remaining = edition.totalUnits - edition.soldUnits;
      const requested = (requestedUnits.get(edition.id) ?? 0) + item.quantity;
      requestedUnits.set(edition.id, requested);
      if (requested > remaining) {
        return NextResponse.json(
          {
            error: `Solo quedan ${remaining} unidades de "${edition.name}"`,
          },
          { status: 400 }
        );
      }
      lineItems.push({
        price_data: {
          currency: "eur",
          product_data: {
            name: `${edition.name} — ${edition.town}`,
            // El número lo asigna el webhook al cobrar: aquí aún no hay reserva
            description: `Edición numerada de ${edition.totalUnits} unidades. El número se asigna al confirmarse el pago`,
          },
          unit_amount: edition.priceCents,
        },
        quantity: item.quantity,
      });
      orderItemsData.push({
        name: `${edition.name} — ${edition.town}`,
        quantity: item.quantity,
        unitPriceCents: edition.priceCents,
        limitedEditionId: edition.id,
      });
    }
  }

  const totalCents = orderItemsData.reduce(
    (sum, i) => sum + i.unitPriceCents * i.quantity,
    0
  );

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json(
      {
        error:
          "Los pagos todavía no están configurados: falta STRIPE_SECRET_KEY en .env.local (ver README).",
      },
      { status: 503 }
    );
  }

  let session;
  try {
    session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/checkout/cancel`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido de Stripe";
    return NextResponse.json(
      { error: `No se pudo iniciar el pago: ${message}` },
      { status: 502 }
    );
  }

  await prisma.order.create({
    data: {
      stripeSessionId: session.id,
      status: "pending",
      totalCents,
      items: {
        create: orderItemsData,
      },
    },
  });

  return NextResponse.json({ url: session.url });
}
