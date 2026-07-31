import Link from "next/link";
import PlaceholderImage from "./PlaceholderImage";
import { formatPrice } from "@/lib/stripe";

interface ProductCardProps {
  slug: string;
  name: string;
  tagline: string;
  priceCents: number;
  image: string | null;
}

export default function ProductCard({
  slug,
  name,
  tagline,
  priceCents,
  image,
}: ProductCardProps) {
  return (
    <Link href={`/producto/${slug}`} className="group block">
      <PlaceholderImage src={image} alt={name} />
      <div className="mt-5 space-y-1">
        <h3 className="font-serif text-xl">{name}</h3>
        <p className="font-sans text-sm text-ink/50">{tagline}</p>
        <p className="font-sans text-sm tracking-wide">{formatPrice(priceCents)}</p>
      </div>
    </Link>
  );
}
