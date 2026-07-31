import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/stripe";
import PlaceholderImage from "@/components/PlaceholderImage";
import AddToCartButton from "@/components/AddToCartButton";

export const dynamic = "force-dynamic";

export default async function ExclusivoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const edition = await prisma.limitedEdition.findUnique({ where: { slug } });
  if (!edition) notFound();

  const images: string[] = JSON.parse(edition.images);
  const remaining = edition.totalUnits - edition.soldUnits;
  const purchasable = edition.status === "disponible" && remaining > 0;

  return (
    <div className="container-vinals py-16">
      <Link href="/exclusivos" className="font-sans text-xs uppercase tracking-widest2 text-ink/50">
        ← Volver a exclusivos
      </Link>

      <div className="mt-8 grid gap-14 md:grid-cols-2">
        <div className="space-y-4">
          <PlaceholderImage src={images[0] ?? null} alt={edition.name} label={edition.town} />
          {images.length > 1 && (
            <div className="grid grid-cols-3 gap-4">
              {images.slice(1).map((img, i) => (
                <PlaceholderImage key={i} src={img} alt={`${edition.name} ${i + 2}`} />
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="section-label">{edition.town} · {edition.province}</p>
          <h1 className="mt-2 font-serif text-4xl">{edition.name}</h1>

          <div className="mt-4 flex items-center gap-3">
            <span className="bg-ink px-3 py-1 font-sans text-[10px] uppercase tracking-widest2 text-paper">
              {edition.status === "proximamente" && "Próximamente"}
              {edition.status === "disponible" && "Disponible"}
              {edition.status === "agotado" && "Agotado"}
            </span>
            {edition.status !== "proximamente" && (
              <span className="font-sans text-xs text-ink/50">
                {remaining} de {edition.totalUnits} unidades disponibles
              </span>
            )}
          </div>

          <p className="mt-6 font-sans text-2xl">{formatPrice(edition.priceCents)}</p>

          <p className="mt-8 max-w-lg font-sans text-sm leading-relaxed text-ink/70">
            {edition.description}
          </p>

          <p className="mt-4 max-w-lg font-sans text-xs italic leading-relaxed text-ink/40">
            Cada unidad se graba con su número de serie (ej. 07/{edition.totalUnits})
            en el momento de la fabricación, por orden de compra.
          </p>

          <div className="mt-10">
            {edition.status === "proximamente" ? (
              <p className="font-sans text-sm text-ink/50">
                Esta edición aún no está a la venta. Vuelve pronto.
              </p>
            ) : (
              <AddToCartButton
                kind="limited"
                slug={edition.slug}
                name={edition.name}
                town={edition.town}
                unitPriceCents={edition.priceCents}
                image={images[0] ?? null}
                maxAvailable={remaining}
                disabled={!purchasable}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
