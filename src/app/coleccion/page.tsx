import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Colección — Viñals",
};

export default async function ColeccionPage() {
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="container-vinals py-20">
      <p className="section-label">La colección</p>
      <h1 className="mt-2 font-serif text-4xl">Tres diseños permanentes</h1>
      <p className="mt-4 max-w-xl font-sans text-sm leading-relaxed text-ink/60">
        El catálogo fijo de Viñals: tres relojes disponibles siempre, pensados
        para acompañar cada día. Sin numeración ni edición limitada.
      </p>

      <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard
            key={p.id}
            slug={p.slug}
            name={p.name}
            tagline={p.tagline}
            priceCents={p.priceCents}
            image={JSON.parse(p.images)[0] ?? null}
          />
        ))}
      </div>
    </div>
  );
}
