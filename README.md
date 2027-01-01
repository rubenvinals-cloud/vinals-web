# Viñals — Tienda online

Web de la marca de relojes **Viñals**: colección fija de 3 diseños + serie de
ediciones exclusivas y numeradas (máx. 50 unidades) inspiradas en pueblos de
Aragón. Construida con Next.js (App Router), Tailwind CSS, Prisma + Postgres
y Stripe Checkout. Pensada para desplegarse en **Netlify**.

## Puesta en marcha

Necesitas una base de datos Postgres (gratuita) para desarrollar, ver
`DESPLIEGUE.md` para cómo crear una en 2 minutos con Neon. Con la cadena de
conexión ya en `.env`:

```bash
npm install
copy .env.local.example .env.local
npx prisma db push
npm run db:seed
npm run dev
```

Abre http://localhost:3000

`prisma db push` crea las tablas en la base de datos según
`prisma/schema.prisma`. `npm run db:seed` la puebla con los 3 diseños fijos y
4 ediciones exclusivas de ejemplo (Albarracín, Alquézar, Aínsa, Sos del Rey
Católico).

## Cómo añadir las imágenes de los relojes (cuando estén listas)

Todavía no hay diseños fotografiados, así que cada reloj muestra un
"placeholder" elegante ("Imagen próximamente"). Cuando tengas las fotos:

1. Copia los archivos en:
   - `public/images/products/` para los 3 diseños fijos.
   - `public/images/exclusivos/` para las ediciones numeradas.
2. Abre **Prisma Studio** (un editor visual tipo hoja de cálculo, sin tocar código):
   ```bash
   npx prisma studio
   ```
3. Entra en la tabla `Product` o `LimitedEdition`, busca la fila del reloj
   (por su `slug`, ej. `moncayo` o `albarracin`) y edita el campo `images`
   con la lista de rutas, por ejemplo:
   ```json
   ["/images/products/moncayo-1.jpg", "/images/products/moncayo-2.jpg"]
   ```
4. Guarda. La web mostrará la imagen real automáticamente (el placeholder
   desaparece solo cuando el campo `images` no está vacío).

No hace falta redesplegar ni tocar ningún componente: el primer elemento del
array se usa como imagen principal y el resto como galería.

## Pagos con Stripe

La tienda usa **Stripe Checkout** (página de pago alojada por Stripe, sin
introducir tarjetas en tu propio servidor).

1. Crea una cuenta gratuita en https://dashboard.stripe.com
2. Copia tus claves de **modo TEST** en `.env.local`:
   - `STRIPE_SECRET_KEY` → Developers → API keys
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` → misma pantalla
3. Para probar el webhook en local (necesario para que se confirme el pago,
   se marque el pedido como pagado y se asigne el número de serie):
   ```bash
   stripe listen --forward-to localhost:3000/api/webhook
   ```
   (instala la Stripe CLI: https://docs.stripe.com/stripe-cli). El comando
   imprime un `whsec_...` que debes copiar en `STRIPE_WEBHOOK_SECRET`.
4. Para pagar en modo test usa la tarjeta `4242 4242 4242 4242`, cualquier
   fecha futura y cualquier CVC.
5. Cuando quieras cobrar de verdad, activa tu cuenta de Stripe y cambia las
   claves por las de **modo LIVE** (empiezan por `sk_live_` / `pk_live_`) más
   el webhook en producción apuntando a tu dominio real.

## Cómo funciona la numeración de los exclusivos

- Cada `LimitedEdition` tiene `totalUnits` (50 por defecto) y `soldUnits`.
- Al completarse el pago (webhook de Stripe), se reserva de forma atómica el
  siguiente número disponible (`soldUnits + 1`) y se guarda en el pedido.
- Cuando `soldUnits` alcanza `totalUnits`, la edición pasa automáticamente a
  estado `agotado` y deja de poder comprarse.
- Si dos personas pagan a la vez la última unidad, la segunda queda con el
  pedido en estado `sin_stock`: está cobrado pero no tiene número. **El
  reembolso se hace a mano** desde el panel de Stripe (las líneas afectadas
  son las ediciones con `editionNumber` vacío).
- Los estados posibles de una edición son: `proximamente`, `disponible`,
  `agotado` (se cambian desde Prisma Studio).

## Pruebas

Comprueban la compra de ediciones numeradas contra un Postgres de pruebas. No
usan claves de Stripe. **Vacían las tablas**, así que usa una base aparte cuyo
nombre contenga `test`; cada vez que cambie el esquema, repite el `db push`:

```powershell
$env:TEST_DATABASE_URL="postgresql://usuario:clave@localhost:5432/vinals_test"
$env:DATABASE_URL=$env:TEST_DATABASE_URL
npx prisma db push
npm test
```

(En PowerShell; al terminar, cierra esa ventana para no dejar `DATABASE_URL`
apuntando a la base de pruebas.)

## Estructura del proyecto

```
src/app/                  páginas (App Router)
  page.tsx                inicio
  coleccion/               listado de los 3 diseños fijos
  producto/[slug]/         ficha de un diseño fijo
  exclusivos/              listado de ediciones numeradas
  exclusivos/[slug]/       ficha de una edición numerada
  carrito/                 carrito de compra
  checkout/success|cancel/ retorno desde Stripe
  api/checkout/            crea la sesión de pago de Stripe
  api/webhook/             confirma el pago y asigna el número de serie
src/components/           componentes de UI reutilizables
src/lib/                  Prisma client, Stripe client, carrito (contexto)
prisma/schema.prisma      modelo de datos
prisma/seed.ts            datos de ejemplo
public/images/            aquí van las fotos de los relojes
```

## Desplegar en Netlify

Ver la guía paso a paso completa en [DESPLIEGUE.md](./DESPLIEGUE.md)
(incluye crear la base de datos Postgres gratuita, subir a GitHub y
conectar Netlify).
