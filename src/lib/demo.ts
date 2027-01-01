// Valor calculado en next.config.mjs a partir de DATABASE_URL.
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export const DEMO_CHECKOUT_MESSAGE =
  "Esto es una demo: la compra está desactivada y no se realiza ningún cargo.";
