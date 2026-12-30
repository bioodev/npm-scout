# AGENTS.md

Guía operativa para agentes en npm-scout. El detalle está en [`docs/`](docs/README.md).

## Comandos

- `npm run dev`: servidor de desarrollo en http://localhost:4321.
- `npm run build`: build SSR con adaptador Node (`dist/`). Con `NETLIFY=true` o
  `DEPLOY_TARGET=netlify` usa `@astrojs/netlify` (`dist/` + `.netlify/`).
- `npm start`: sirve el build Node (`dist/server/entry.mjs`).
- `npm run db:push`: aplica el esquema Drizzle a `TURSO_DATABASE_URL` (`file:local.db` vale).
- No hay pruebas automatizadas: verifica con build y levantando el servidor.

## Estructura

- `src/pages/`: rutas Astro. `api/[...route].ts` delega todo `/api/*` a la app Hono.
- `src/server/`: Hono. `routes/` (packages, compare, trends, categories, retry, ai),
  `services/npm-fetcher.ts` (todas las APIs externas), `middleware/cache.ts`.
- `src/components/react/`: islas React. Las que usan React Query se envuelven con `withQuery()`.
- `src/i18n/translations.ts`: textos EN/ES; idioma en Nanostores (`src/stores/`).
- `src/lib/db/`: cliente libSQL y esquema Drizzle (sin uso en rutas todavía).

## Reglas

- Integraciones externas solo en `src/server/services/`. Devuelven `null` o `[]` si fallan.
- Rutas nuevas: `export const xRoute = new Hono()` en `src/server/routes/` y registrar en
  `src/server/index.ts`.
- Secretos solo del lado del servidor (`process.env` / `import.meta.env` sin `PUBLIC_`). Nunca
  claves en variables `PUBLIC_*`. La app debe funcionar sin ninguna variable.
- La IA está desactivada (`/api/ai/status` → `enabled: false`). Si se integra un proveedor, la
  clave va en el servidor y el panel debe seguir ocultándose sin ella.
- Textos visibles en ambos idiomas (`en` y `es` en `translations.ts`).
- No versionar `.env*` (salvo `.env.example`), `*.db`, `.claude/` ni `docs/notas/`.
- Antes de commitear: `gitleaks git . --no-banner --redact`.

## Documentación

- [`docs/context.md`](docs/context.md): propósito, alcance y glosario.
- [`docs/architecture.md`](docs/architecture.md): componentes, fuentes de datos y despliegue.
- [`docs/design.md`](docs/design.md): interfaz.
- [`docs/hero-dithering.md`](docs/hero-dithering.md): fondo animado del inicio.
