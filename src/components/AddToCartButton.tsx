"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import type { CartItemKind } from "@/lib/types";

interface AddToCartButtonProps {
  kind: CartItemKind;
  slug: string;
  name: string;
  town?: string;
  unitPriceCents: number;
  image: string | null;
  maxAvailable?: number;
  disabled?: boolean;
}

export default function AddToCartButton({
  kind,
  slug,
  name,
  town,
  unitPriceCents,
  image,
  maxAvailable,
  disabled,
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const router = useRouter();

  if (disabled) {
    return (
      <button
        disabled
        className="btn-outline w-full cursor-not-allowed opacity-40 sm:w-auto"
      >
        Agotado
      </button>
    );
  }

  const max = maxAvailable ?? 99;

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      {kind === "product" && (
        <div className="flex items-center border border-ink/20">
          <button
            className="px-3 py-2 text-lg"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Restar unidad"
          >
            −
          </button>
          <span className="min-w-[2rem] text-center font-sans text-sm">{quantity}</span>
          <button
            className="px-3 py-2 text-lg"
            onClick={() => setQuantity((q) => Math.min(max, q + 1))}
            aria-label="Sumar unidad"
          >
            +
          </button>
        </div>
      )}

      <button
        className="btn-primary w-full sm:w-auto"
        onClick={() => {
          addItem({
            kind,
            slug,
            name,
            town,
            unitPriceCents,
            image,
            quantity,
            maxAvailable,
          });
          setAdded(true);
          setTimeout(() => setAdded(false), 1800);
        }}
      >
        {added ? "Añadido ✓" : "Añadir al carrito"}
      </button>

      {added && (
        <button
          className="font-sans text-xs uppercase tracking-widest2 underline underline-offset-4"
          onClick={() => router.push("/carrito")}
        >
          Ver carrito
        </button>
      )}
    </div>
  );
}
