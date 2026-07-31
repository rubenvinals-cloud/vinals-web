import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ExclusivoCard from "@/components/ExclusivoCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Exclusivos — Viñals",
};

export default async function ExclusivosPage() {
  const editions = await prisma.limitedEdition.findMany({
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="container-vinals py-20">
      <p className="section-label">Serie limitada · Aragón</p>
      <h1 className="mt-2 font-serif text-4xl">Ediciones exclusivas numeradas</h1>
      <p className="mt-4 max-w-2xl font-sans text-sm leading-relaxed text-ink/60">
        Cada edición está inspirada en una localidad de Aragón y se fabrica en
        un máximo de 50 unidades, numeradas de forma individual (ej. 07/50).
        Iremos ampliando el mapa más allá de Aragón en el futuro.
      </p>

      <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {editions.map((e) => (
          <ExclusivoCard
            key={e.id}
            slug={e.slug}
            town={e.town}
            province={e.province}
            name={e.name}
            priceCents={e.priceCents}
            totalUnits={e.totalUnits}
            soldUnits={e.soldUnits}
            status={e.status}
            image={JSON.parse(e.images)[0] ?? null}
          />
        ))}
      </div>

      {editions.length === 0 && (
        <p className="mt-10 font-sans text-sm text-ink/50">
          Todavía no hay ediciones publicadas. Vuelve pronto.
        </p>
      )}
    </div>
  );
}
