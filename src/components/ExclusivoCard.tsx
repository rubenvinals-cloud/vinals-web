import Link from "next/link";
import PlaceholderImage from "./PlaceholderImage";
import { formatPrice } from "@/lib/stripe";

interface ExclusivoCardProps {
  slug: string;
  town: string;
  province: string;
  name: string;
  priceCents: number;
  totalUnits: number;
  soldUnits: number;
  status: string;
  image: string | null;
}

const STATUS_LABEL: Record<string, string> = {
  proximamente: "Próximamente",
  disponible: "Disponible",
  agotado: "Agotado",
};

export default function ExclusivoCard({
  slug,
  town,
  province,
  name,
  priceCents,
  totalUnits,
  soldUnits,
  status,
  image,
}: ExclusivoCardProps) {
  const remaining = totalUnits - soldUnits;

  return (
    <Link href={`/exclusivos/${slug}`} className="group block">
      <div className="relative">
        <PlaceholderImage src={image} alt={name} label={town} />
        <span className="absolute left-3 top-3 bg-ink px-3 py-1 font-sans text-[10px] uppercase tracking-widest2 text-paper">
          {STATUS_LABEL[status] ?? status}
        </span>
      </div>
      <div className="mt-5 space-y-1">
        <p className="section-label">{town} · {province}</p>
        <h3 className="font-serif text-xl">{name}</h3>
        <p className="font-sans text-sm text-ink/50">
          Edición numerada de {totalUnits} unidades
          {status !== "proximamente" && ` · ${remaining} disponibles`}
        </p>
        <p className="font-sans text-sm tracking-wide">{formatPrice(priceCents)}</p>
      </div>
    </Link>
  );
}
