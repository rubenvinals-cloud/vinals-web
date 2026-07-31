import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import ExclusivoCard from "@/components/ExclusivoCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, editions] = await Promise.all([
    prisma.product.findMany({ where: { active: true }, orderBy: { createdAt: "asc" } }),
    prisma.limitedEdition.findMany({ orderBy: { createdAt: "asc" }, take: 3 }),
  ]);

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-ink/10">
        <div className="container-vinals grid min-h-[70vh] items-center gap-12 py-20 md:grid-cols-2">
          <div>
            <p className="section-label">Relojería española</p>
            <h1 className="mt-4 font-serif text-5xl leading-tight md:text-6xl">
              El tiempo, medido con carácter aragonés.
            </h1>
            <p className="mt-6 max-w-md font-sans text-base leading-relaxed text-ink/60">
              Viñals crea relojes atemporales: tres diseños permanentes y
              series exclusivas, numeradas una a una, inspiradas en los
              pueblos de Aragón.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link href="/coleccion" className="btn-primary">Ver colección</Link>
              <Link href="/exclusivos" className="btn-outline">Ediciones exclusivas</Link>
            </div>
          </div>
          <div className="placeholder-frame aspect-[4/5]">
            <p className="font-sans text-[11px] uppercase tracking-widest2 text-ink/40">
              Imagen de marca próximamente
            </p>
          </div>
        </div>
      </section>

      {/* Colección fija */}
      <section className="container-vinals py-24">
        <div className="flex items-end justify-between">
          <div>
            <p className="section-label">La colección</p>
            <h2 className="mt-2 font-serif text-3xl">Tres diseños, sin fecha de caducidad</h2>
          </div>
          <Link href="/coleccion" className="hidden font-sans text-xs uppercase tracking-widest2 md:block">
            Ver todo →
          </Link>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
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
      </section>

      {/* Exclusivos teaser */}
      <section className="bg-ink/[0.03] py-24">
        <div className="container-vinals">
          <div className="flex items-end justify-between">
            <div>
              <p className="section-label">Serie limitada · Aragón</p>
              <h2 className="mt-2 font-serif text-3xl">
                50 unidades. Un pueblo. Un número.
              </h2>
              <p className="mt-4 max-w-xl font-sans text-sm leading-relaxed text-ink/60">
                Cada edición exclusiva rinde homenaje a una localidad aragonesa,
                con un máximo de 50 relojes numerados individualmente. Cuando se
                agotan, no se vuelven a fabricar.
              </p>
            </div>
            <Link href="/exclusivos" className="hidden font-sans text-xs uppercase tracking-widest2 md:block">
              Ver todo →
            </Link>
          </div>

          <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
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

          <div className="mt-10 text-center md:hidden">
            <Link href="/exclusivos" className="btn-outline">Ver todos los exclusivos</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
