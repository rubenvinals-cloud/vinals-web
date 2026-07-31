import Link from "next/link";

export default function CheckoutCancelPage() {
  return (
    <div className="container-vinals max-w-2xl py-24 text-center">
      <h1 className="font-serif text-4xl">Pago cancelado</h1>
      <p className="mt-4 font-sans text-sm text-ink/60">
        No se ha realizado ningún cargo. Tu carrito sigue intacto.
      </p>
      <Link href="/carrito" className="btn-primary mt-10 inline-flex">
        Volver al carrito
      </Link>
    </div>
  );
}
