// Sin DATABASE_URL la web se compila en modo demo: catálogo de ejemplo y compra
// desactivada. Se fija al compilar para que páginas estáticas, servidor y
// navegador coincidan; si cambia la variable, hay que volver a compilar.
const demoMode = !process.env.DATABASE_URL;

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_DEMO_MODE: demoMode ? "true" : "false",
  },
};

export default nextConfig;
