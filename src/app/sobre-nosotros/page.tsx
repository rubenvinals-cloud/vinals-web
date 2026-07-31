import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sobre nosotros — Viñals",
};

export default function SobreNosotrosPage() {
  return (
    <div className="container-vinals max-w-3xl py-20">
      <p className="section-label">Sobre nosotros</p>
      <h1 className="mt-2 font-serif text-4xl">Viñals</h1>

      <div className="mt-8 space-y-6 font-sans text-base leading-relaxed text-ink/70">
        <p>
          Viñals nace con una idea sencilla: crear relojes que combinen un
          diseño atemporal con historias reales, las de los pueblos que
          forman Aragón.
        </p>
        <p>
          Nuestra colección permanente reúne tres diseños pensados para
          durar, sin fecha de caducidad. Junto a ellos, lanzamos series
          exclusivas y numeradas —un máximo de 50 unidades por edición—
          inspiradas en una localidad aragonesa distinta cada vez. Cuando se
          agotan, no se vuelven a fabricar.
        </p>
        <p>
          De momento centramos estas ediciones en Aragón, la tierra donde
          nació la marca, pero el objetivo es ampliar el mapa a toda España
          en el futuro.
        </p>
        <p>
          Cada reloj Viñals se piensa para acompañar, no para sustituirse.
        </p>
      </div>
    </div>
  );
}
