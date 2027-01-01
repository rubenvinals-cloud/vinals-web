# Guía de despliegue: Viñals en Netlify

Esta guía tiene pasos que yo (el asistente) ya he preparado en el código, y
pasos que tienes que hacer tú porque requieren tu cuenta (no puedo crear
cuentas ni iniciar sesión por ti). Están marcados claramente.

---

## Opción rápida: publicar solo la demo

Para enseñar la web sin crear base de datos ni cuenta de Stripe. Muestra los 3
diseños fijos y las 4 ediciones de ejemplo, con un aviso de demostración
arriba y la compra desactivada.

**Hazlo tú:**

1. Entra en https://app.netlify.com con tu cuenta de GitHub.
2. "Add new project" → "Import a Git repository" → GitHub → autoriza el
   acceso → elige `vinals-web`.
3. Deja la configuración tal cual y **no añadas ninguna variable de entorno**.
   Si ya existe `DATABASE_URL` en el proyecto o en tu equipo de Netlify, la web
   no se compilará como demo.
4. Pulsa "Publish" y espera a que termine.
5. Comprueba que la web sea pública: en los equipos nuevos de Netlify los
   proyectos nacen privados y tu amigo no podría abrirla. Pulsa "Make public",
   o ve a Project configuration → General → Visitor access → Project
   visibility.
6. Comparte la URL `https://….netlify.app` que te da Netlify.

**Cómo funciona:** si falta `DATABASE_URL` al compilar, la web sale en modo
demo. Para pasar a la tienda real, sigue los pasos de abajo, añade las
variables y **vuelve a desplegar**: el cambio no se aplica hasta entonces.
Por eso `DATABASE_URL` debe estar disponible también durante la compilación
(en Netlify, ámbito "Builds"), no solo en las funciones.

Para verla en tu ordenador, sin `DATABASE_URL` en `.env` ni `.env.local`:

```bash
npm install
npm run build
npm start
```

---

## 1. Base de datos Postgres gratuita (Neon)

**Hazlo tú:**

1. Ve a https://neon.tech y crea una cuenta gratuita (con GitHub o email).
2. Crea un proyecto nuevo (cualquier nombre, ej. "vinals").
3. En el dashboard del proyecto, copia el **Connection string** (empieza por
   `postgresql://...`). Asegúrate de copiar la versión "pooled" si te da a
   elegir.
4. Pégamelo en el chat, o directamente edita tú mismo `E:\ViñalsWeb\.env` y
   `E:\ViñalsWeb\.env.local` sustituyendo la línea `DATABASE_URL="file:./dev.db"`
   por:
   ```
   DATABASE_URL="postgresql://usuario:contraseña@ep-xxxx.neon.tech/neondb?sslmode=require"
   ```

**Lo hago yo en cuanto tenga la cadena de conexión:**

```bash
npx prisma db push
npm run db:seed
```

Esto crea las tablas y las rellena con los 3 diseños fijos + 4 ediciones
exclusivas de ejemplo.

> Alternativa: [Supabase](https://supabase.com) también tiene plan gratuito
> y funciona igual (Settings → Database → Connection string).

---

## 2. Repositorio en GitHub

**Hazlo tú:**

1. Ve a https://github.com/new
2. Crea un repositorio nuevo, por ejemplo `vinals-web` (puede ser privado).
3. **No** marques "Add a README" (ya tenemos uno).
4. Copia la URL que te da GitHub, algo como:
   `https://github.com/tu-usuario/vinals-web.git`
5. Pégamela en el chat.

**Lo hago yo en cuanto tenga la URL** (ya me diste permiso, así que en
cuanto la tenga hago el push directamente):

```bash
git remote add origin https://github.com/tu-usuario/vinals-web.git
git branch -M main
git push -u origin main
```

---

## 3. Conectar y desplegar en Netlify

**Hazlo tú** (requiere iniciar sesión, no puedo hacerlo por ti):

1. Ve a https://app.netlify.com y entra con GitHub (o crea cuenta gratis).
2. "Add new site" → "Import an existing project" → elige GitHub → autoriza
   el acceso → selecciona el repositorio `vinals-web`.
3. Netlify detectará automáticamente Next.js (gracias al `netlify.toml` que
   ya está en el proyecto). Deja el build command (`npm run build`) tal cual.
4. Antes de darle a "Deploy", añade las variables de entorno en
   "Add environment variables" (o después en Site settings → Environment
   variables):
   - `DATABASE_URL` → la cadena de conexión de Neon/Supabase.
   - `STRIPE_SECRET_KEY` → tu clave secreta de Stripe (test o live).
   - `STRIPE_WEBHOOK_SECRET` → la obtienes en el paso 4.
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` → tu clave pública de Stripe.
   - `NEXT_PUBLIC_SITE_URL` → la URL que te asigna Netlify, ej.
     `https://vinals-web.netlify.app` (puedes editarla después del primer
     deploy y volver a desplegar).
5. Dale a "Deploy site". En unos minutos tendrás la web online.

**Alternativa por terminal** (si prefieres no usar el panel web): puedo
prepararte los comandos de la Netlify CLI (`npx netlify login`,
`npx netlify init`, `npx netlify deploy --prod`), pero el `login` abre tu
navegador y tienes que autenticarte tú mismo — dime si quieres que sigamos
por ahí en vez de por el panel web.

---

## 4. Webhook de Stripe apuntando a producción

**Hazlo tú:**

1. Ve a https://dashboard.stripe.com/webhooks → "Add endpoint".
2. URL del endpoint: `https://tu-sitio.netlify.app/api/webhook`
3. Evento a escuchar: `checkout.session.completed`
4. Copia el "Signing secret" (`whsec_...`) y añádelo como `STRIPE_WEBHOOK_SECRET`
   en las variables de entorno de Netlify (paso 3.4), luego vuelve a
   desplegar (Netlify → Deploys → Trigger deploy).

---

## Resumen de lo que falta que hagas tú

- [ ] Cuenta Neon/Supabase + cadena de conexión Postgres
- [ ] Repositorio GitHub vacío + URL
- [ ] Cuenta Netlify + conectar el repositorio (login vía panel web)
- [ ] Cuenta Stripe + claves + webhook de producción

En cuanto me pases la cadena de conexión de Postgres y la URL del repo de
GitHub, yo me encargo del resto del código y del push.
