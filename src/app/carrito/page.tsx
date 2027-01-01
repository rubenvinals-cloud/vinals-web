"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { DEMO_CHECKOUT_MESSAGE, DEMO_MODE } from "@/lib/demo";
import { formatPrice } from "@/lib/stripe";

export default function CarritoPage() {
  const { items, removeItem, setQuantity, totalCents } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo iniciar el pago");
      window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error inesperado");
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-vinals py-24 text-center">
        <h1 className="font-serif text-3xl">Tu carrito está vacío</h1>
        <p className="mt-3 font-sans text-sm text-ink/50">
          Descubre la colección o las ediciones exclusivas de Viñals.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/coleccion" className="btn-primary">Ver colección</Link>
          <Link href="/exclusivos" className="btn-outline">Ver exclusivos</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-vinals py-16">
      <h1 className="font-serif text-4xl">Tu carrito</h1>

      <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
        {items.map((item) => (
          <div key={item.slug} className="flex items-center gap-6 py-6">
            <div className="h-20 w-20 shrink-0 overflow-hidden bg-ink/[0.05]">
              {item.image ? (
                <Image src={item.image} alt={item.name} width={80} height={80} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-sans text-[9px] uppercase text-ink/30">
                  Próx.
                </div>
              )}
            </div>

            <div className="flex-1">
              <p className="font-serif text-lg">{item.name}</p>
              {item.town && <p className="font-sans text-xs text-ink/50">{item.town}</p>}
              <p className="font-sans text-sm text-ink/60">{formatPrice(item.unitPriceCents)}</p>
            </div>

            <div className="flex items-center border border-ink/20">
              <button
                className="px-3 py-1"
                onClick={() => setQuantity(item.slug, item.quantity - 1)}
              >
                −
              </button>
              <span className="min-w-[2rem] text-center font-sans text-sm">{item.quantity}</span>
              <button
                className="px-3 py-1"
                onClick={() => setQuantity(item.slug, item.quantity + 1)}
              >
                +
              </button>
            </div>

            <p className="w-24 text-right font-sans text-sm">
              {formatPrice(item.unitPriceCents * item.quantity)}
            </p>

            <button
              onClick={() => removeItem(item.slug)}
              aria-label="Eliminar"
              className="text-ink/40 hover:text-ink"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-col items-end gap-4">
        <p className="font-serif text-2xl">Total: {formatPrice(totalCents)}</p>
        {error && <p className="font-sans text-sm text-red-600">{error}</p>}
        {DEMO_MODE ? (
          <>
            <p className="font-sans text-sm text-ink/60">{DEMO_CHECKOUT_MESSAGE}</p>
            <button className="btn-outline pointer-events-none opacity-40" disabled>
              Compra desactivada
            </button>
          </>
        ) : (
          <button className="btn-primary" onClick={handleCheckout} disabled={loading}>
            {loading ? "Redirigiendo…" : "Finalizar compra"}
          </button>
        )}
      </div>
    </div>
  );
}
