import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/stripe";
import PlaceholderImage from "@/components/PlaceholderImage";
import AddToCartButton from "@/components/AddToCartButton";

export const dynamic = "force-dynamic";

export default async function ProductoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product || !product.active) notFound();

  const images: string[] = JSON.parse(product.images);

  return (
    <div className="container-vinals py-16">
      <Link href="/coleccion" className="font-sans text-xs uppercase tracking-widest2 text-ink/50">
        ← Volver a la colección
      </Link>

      <div className="mt-8 grid gap-14 md:grid-cols-2">
        <div className="space-y-4">
          <PlaceholderImage src={images[0] ?? null} alt={product.name} />
          {images.length > 1 && (
            <div className="grid grid-cols-3 gap-4">
              {images.slice(1).map((img, i) => (
                <PlaceholderImage key={i} src={img} alt={`${product.name} ${i + 2}`} />
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="font-serif text-4xl">{product.name}</h1>
          <p className="mt-2 font-sans text-base text-ink/50">{product.tagline}</p>
          <p className="mt-6 font-sans text-2xl">{formatPrice(product.priceCents)}</p>

          <p className="mt-8 max-w-lg font-sans text-sm leading-relaxed text-ink/70">
            {product.description}
          </p>

          <div className="mt-10">
            <AddToCartButton
              kind="product"
              slug={product.slug}
              name={product.name}
              unitPriceCents={product.priceCents}
              image={images[0] ?? null}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
