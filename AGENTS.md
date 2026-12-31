# AGENTS.md

Guía operativa para agentes en npm-scout. El detalle está en [`docs/`](docs/README.md).

## Comandos

- `npm run dev`: desarrollo en http://localhost:4321 (funciona sin instantánea).
- `npm run snapshot`: genera `src/data/snapshot.json` y `public/snapshot.json` (~6 min, red).
- `npm run build`: corre la instantánea (`npm run snapshot`) y luego `astro build` (salida estática en `dist/`). La instantánea se reutiliza si la publicada tiene menos de 6 días; `SNAPSHOT_FORCE=1` la regenera (~8 min).
- `npm run audit:osv`: OSV-Scanner local (requiere el binario `osv-scanner`; en CI corre `.github/workflows/osv-scanner.yml`).
- `npx tsc --noEmit`: tipos. No hay pruebas automatizadas: verifica con build y navegador.

## Estructura

- Sitio 100 % estático: sin servidor, API ni base de datos. No agregar adaptadores SSR.
- `src/pages/`: `compare/index.astro` es la página de comparación genérica (el cliente lee los paquetes
  de `location.pathname` o `?p=`; `public/_redirects` hace el rewrite, sin `!`); `compare/[...pkgs].astro` prerenderiza solo las curadas. `explore/[category]` usa
  `getStaticPaths`. OG por página: `src/pages/og/[...slug].png.ts` (+ `src/lib/og.ts`); `public/og.png` con `node scripts/build-og.mjs`.
- `src/lib/data/`: capa de datos del navegador (`sources.ts` una función por fuente, `cache.ts`
  localStorage 24 h, `index.ts` alto nivel). `src/lib/snapshot.ts` carga la instantánea.
- `src/components/react/`: islas React; las que usan React Query se envuelven con `withQuery()`.
- `scripts/build-snapshot.mjs`: instantánea semanal y tendencias (Node 22, sin GitHub).
- `src/i18n/translations.ts`: textos EN/ES; idioma en Nanostores (`src/stores/`).

## Reglas

- Integraciones externas solo en `src/lib/data/sources.ts`, con CORS verificado por curl (con un User-Agent descriptivo: ecosyste.ms bloquea el de curl), timeout de
  6 s y `null` si fallan; nunca lanzar al componente.
- Sin secretos ni variables de entorno: todo corre en el navegador. No hay tokens de GitHub.
- No leer `localStorage` en el primer render (hidratación, React #418): usar `useEffect`.
- Textos visibles en ambos idiomas (`en` y `es` en `translations.ts`).
- `src/data/snapshot.json` y `public/snapshot.json` son generados e ignorados por git.
- No versionar `.env*` (salvo `.env.example`), `dist/`, `.claude/` ni `docs/notas/`.
- Antes de commitear: `gitleaks git . --no-banner --redact`.

## Documentación

- [`docs/context.md`](docs/context.md): propósito, alcance y glosario.
- [`docs/architecture.md`](docs/architecture.md): componentes, fuentes de datos y despliegue.
- [`docs/design.md`](docs/design.md): interfaz.
- [`docs/hero-dithering.md`](docs/hero-dithering.md): fondo animado del inicio.
- [`docs/plans/`](docs/plans/): planes fechados.
