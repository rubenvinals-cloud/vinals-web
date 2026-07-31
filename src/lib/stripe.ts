import Stripe from "stripe";

const secretKey = process.env.STRIPE_SECRET_KEY;

if (!secretKey) {
  // No lanzamos error en build/import time: solo al intentar usarlo,
  // para que el resto del sitio funcione aunque aún no haya claves de Stripe.
  console.warn(
    "STRIPE_SECRET_KEY no está configurada. El checkout no funcionará hasta añadirla en .env.local"
  );
}

export const stripe = new Stripe(secretKey ?? "sk_test_placeholder");

export function formatPrice(cents: number, currency = "EUR") {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency,
  }).format(cents / 100);
}
