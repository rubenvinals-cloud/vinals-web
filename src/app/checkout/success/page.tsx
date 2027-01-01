import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;

  const order = session_id
    ? await prisma.order.findUnique({
        where: { stripeSessionId: session_id },
        include: { items: true },
      })
    : null;

  return (
    <div className="container-vinals max-w-2xl py-24 text-center">
      <h1 className="font-serif text-4xl">¡Gracias por tu compra!</h1>

      {!order && (
        <p className="mt-4 font-sans text-sm text-ink/60">
          Hemos recibido tu pedido. Te enviaremos la confirmación por email en breve.
        </p>
      )}

      {order && (
        <div className="mt-10 space-y-4 border-y border-ink/10 py-8 text-left">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between font-sans text-sm">
              <div>
                <p>{item.name}</p>
                {item.editionNumber && (
                  <p className="text-xs text-ink/50">
                    Nº de serie {String(item.editionNumber).padStart(2, "0")}
                    {item.quantity > 1 &&
                      `–${String(item.editionNumber + item.quantity - 1).padStart(2, "0")}`}
                  </p>
                )}
              </div>
              <p>{formatPrice(item.unitPriceCents * item.quantity)}</p>
            </div>
          ))}
          <div className="flex justify-between border-t border-ink/10 pt-4 font-serif text-lg">
            <p>Total</p>
            <p>{formatPrice(order.totalCents)}</p>
          </div>
          {order.status === "sin_stock" && (
            <p className="font-sans text-sm text-red-600">
              La edición se agotó mientras se completaba tu pago. Las líneas sin
              número de serie no se pueden servir: contactaremos contigo para
              devolverte su importe.
            </p>
          )}
          {order.status !== "paid" && order.status !== "sin_stock" && (
            <p className="font-sans text-xs italic text-ink/40">
              Confirmando el pago… si el número de serie no aparece todavía,
              recibirás la confirmación por email en unos minutos.
            </p>
          )}
        </div>
      )}

      <Link href="/" className="btn-primary mt-10 inline-flex">
        Volver al inicio
      </Link>
    </div>
  );
}
