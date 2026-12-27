# Shortly

Acortador de enlaces. Cualquiera puede acortar una dirección; si inicias sesión con Google, tus enlaces quedan guardados y ves cuántas visitas recibe cada uno.

**Web:** [shortlly.vercel.app](https://shortlly.vercel.app)

![Página principal de Shortly](./public/shortly.png)

## Tecnologías

- [Astro](https://astro.build) con React para el formulario
- [Drizzle](https://orm.drizzle.team) con [Turso](https://turso.tech) (SQLite)
- [Auth.js](https://authjs.dev) para entrar con Google
- Tailwind CSS y daisyUI

## Desarrollo

Necesitas Node 24 y pnpm.

```bash
pnpm install
pnpm dev
```

En local se usa una base de datos de prueba, así que no hace falta configurar nada para acortar enlaces. Para iniciar sesión, copia `.env.example` como `.env` y completa las claves de Google.

## Publicación

El proyecto se publica en Vercel con estas variables de entorno:

| Variable | Para qué sirve |
| --- | --- |
| `TURSO_DATABASE_URL` | Dirección de la base de datos (`libsql://...`) |
| `TURSO_AUTH_TOKEN` | Clave de la base de datos |
| `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` | Inicio de sesión con Google |
| `AUTH_SECRET` | Firma de las sesiones |
| `AUTH_TRUST_HOST` | `true` |

Las tablas se crean solas al compilar (`scripts/setup-db.mjs`).

En la [consola de Google](https://console.cloud.google.com/) la dirección de retorno es `https://shortlly.vercel.app/api/auth/callback/google`.

## Cómo está organizado

- `src/db/`: conexión y tablas de usuarios y enlaces
- `src/lib/links.ts`: crear, abrir y borrar enlaces
- `src/lib/user.ts`: usuario de la sesión
- `src/pages/api/links.ts`: la API que usa la web
- `src/pages/[code].astro`: abre el enlace corto y suma la visita
