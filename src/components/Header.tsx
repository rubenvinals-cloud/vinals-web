"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";

const NAV_LINKS = [
  { href: "/coleccion", label: "Colección" },
  { href: "/exclusivos", label: "Exclusivos" },
  { href: "/sobre-nosotros", label: "Sobre nosotros" },
  { href: "/contacto", label: "Contacto" },
];

export default function Header() {
  const { totalCount } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur">
      <div className="container-vinals flex h-20 items-center justify-between">
        <Link href="/" className="font-serif text-2xl tracking-widest2">
          VIÑALS
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-sans text-xs uppercase tracking-widest2 text-ink/70 transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/carrito"
            className="relative flex items-center gap-2 font-sans text-xs uppercase tracking-widest2"
            aria-label="Ver carrito"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 7h13l-1.2 9.6A2 2 0 0 1 15.8 18H8.2a2 2 0 0 1-2-1.8L5 4H2"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="9" cy="21" r="1.2" fill="currentColor" />
              <circle cx="16" cy="21" r="1.2" fill="currentColor" />
            </svg>
            <span className="hidden sm:inline">Carrito</span>
            {totalCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] text-paper">
                {totalCount}
              </span>
            )}
          </Link>

          <button
            className="md:hidden"
            aria-label="Abrir menú"
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-ink/10 md:hidden">
          <div className="container-vinals flex flex-col gap-1 py-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-2 font-sans text-sm uppercase tracking-widest2 text-ink/70"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
