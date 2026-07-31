import Image from "next/image";

interface PlaceholderImageProps {
  src?: string | null;
  alt: string;
  label?: string;
  className?: string;
}

/**
 * Muestra la imagen real del reloj si ya existe (src != null), o un espacio
 * reservado elegante mientras el diseño no está fotografiado todavía.
 * En cuanto se añada la ruta de imagen en la base de datos / seed, este
 * componente empieza a mostrarla automáticamente sin tocar código.
 */
export default function PlaceholderImage({
  src,
  alt,
  label,
  className = "",
}: PlaceholderImageProps) {
  if (src) {
    return (
      <div className={`relative aspect-square w-full overflow-hidden ${className}`}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`placeholder-frame ${className}`}>
      <div className="flex flex-col items-center gap-3 px-6 text-center">
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          className="text-ink/30"
        >
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.2" />
          <path d="M12 8v4l2.5 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M9.5 2.5h5M9.5 21.5h5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <p className="font-sans text-[11px] uppercase tracking-widest2 text-ink/40">
          Imagen próximamente
        </p>
        {label && (
          <p className="font-serif text-lg italic text-ink/50">{label}</p>
        )}
      </div>
    </div>
  );
}
