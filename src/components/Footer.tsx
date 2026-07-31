import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-ink/10 bg-ink text-paper/70">
      <div className="container-vinals grid gap-10 py-16 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl tracking-widest2 text-paper">VIÑALS</p>
          <p className="mt-3 max-w-xs font-sans text-sm leading-relaxed">
            Relojería española. Tres diseños permanentes y series limitadas
            numeradas inspiradas en los pueblos de Aragón.
          </p>
        </div>

        <div>
          <p className="section-label !text-gold-light">Navegación</p>
          <ul className="mt-4 space-y-2 font-sans text-sm">
            <li><Link href="/coleccion" className="hover:text-paper">Colección</Link></li>
            <li><Link href="/exclusivos" className="hover:text-paper">Exclusivos</Link></li>
            <li><Link href="/sobre-nosotros" className="hover:text-paper">Sobre nosotros</Link></li>
            <li><Link href="/contacto" className="hover:text-paper">Contacto</Link></li>
          </ul>
        </div>

        <div>
          <p className="section-label !text-gold-light">Contacto</p>
          <ul className="mt-4 space-y-2 font-sans text-sm">
            <li>hola@vinals.es</li>
            <li>Aragón, España</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-paper/10 py-6">
        <p className="container-vinals font-sans text-xs text-paper/40">
          © {new Date().getFullYear()} Viñals. Todos los derechos reservados.
        </p>
      </div>
    </footer>
  );
}
