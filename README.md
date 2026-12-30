# npm Scout

npm Scout es una web para comparar paquetes npm lado a lado antes de elegir una dependencia. Reúne en
una sola tabla datos que hoy están repartidos en varios sitios: descargas, estrellas e issues de
GitHub, tamaño, licencia, uso en CDN y paquetes relacionados. Está pensada para personas que
desarrollan en JavaScript o TypeScript y quieren decidir con datos y no solo por costumbre.

![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue)
![Astro 5](https://img.shields.io/badge/Astro-5-BC52EE)
![Hono](https://img.shields.io/badge/Hono-API-E36002)
![React 19](https://img.shields.io/badge/React-19-61DAFB)
![Estado: temprano](https://img.shields.io/badge/estado-temprano-orange)

**Demo:** https://npm-scout.netlify.app

## Capturas

![Búsqueda de paquetes con sugerencias y descargas semanales](docs/img/busqueda.png)

![Tabla comparativa de zustand, jotai y valtio](docs/img/comparacion.png)

## Qué hace

- **Búsqueda con sugerencias.** Consulta npms.io y, si hay pocos resultados, completa con la búsqueda
  del registry de npm ordenada con fuzzysort. Muestra descargas semanales de los primeros resultados.
- **Comparación en `/compare/a+b+c`.** Una tabla con descripción, licencia, estrellas, descargas
  (semana, mes y año), hits en jsDelivr, estado de mantenimiento, última versión y fecha, tamaño
  (Bundlephobia y PackagePhobia), puntuación de Snyk, JSR, palabras clave y paquetes relacionados.
  Marca con una insignia al mejor de cada métrica (más estrellas, más descargas, más reciente).
- **Tendencias.** Gráfico de descargas semanales del último año y de hits de CDN (lightweight-charts).
- **README en un modal**, renderizado con react-markdown.
- **Explorar.** 10 categorías y 20 subcategorías curadas a mano (`src/data/categories.json`) y 12
  comparaciones sugeridas (`src/data/curated-comparisons.json`).
- **Interfaz en inglés y español**, con tema claro y oscuro.
- **Respaldos.** Si el registry de npm falla, prueba con npmmirror y cnpmjs.

## Arquitectura

![Diagrama de arquitectura de npm Scout](docs/img/arquitectura.svg)

El diagrama se genera con [Trama](https://github.com/bioodev/trama) desde [docs/arquitectura.trama](docs/arquitectura.trama).

Astro renderiza las páginas en el servidor y monta una app Hono en `/api/*`. Las islas React piden
los datos a esa API con TanStack Query, y la API consulta en paralelo los servicios públicos. No
hay base de datos en uso: cada comparación se arma en vivo. Detalle en
[docs/architecture.md](docs/architecture.md).

## Requisitos

- Node.js 22 (es la versión con la que se probó).
- Acceso a internet: todos los datos vienen de APIs públicas.
- No hace falta ninguna clave para buscar y comparar.

## Instalación y uso

```bash
npm install
npm run dev          # http://localhost:4321
```

Build de producción con servidor Node:

```bash
npm run build
npm start            # node ./dist/server/entry.mjs (PORT y HOST opcionales)
```

### Base de datos local (opcional)

El esquema Drizzle (`src/lib/db/schema.ts`) define tablas para paquetes, métricas, comparaciones
guardadas y análisis de IA, pero ninguna ruta las usa todavía. Si quieres crear las tablas sin
Turso, usa un archivo libSQL local:

```bash
echo "TURSO_DATABASE_URL=file:local.db" >> .env
npm run db:push      # crea local.db con las 5 tablas
```

### Netlify

El proyecto incluye `netlify.toml` y el adaptador `@astrojs/netlify`. En los builds de Netlify
(`NETLIFY=true`) se generan funciones SSR; en local se sigue usando el servidor Node. Para probar
el build de Netlify en tu equipo: `DEPLOY_TARGET=netlify npm run build`.

- Comando: `npm run build`. Carpeta publicada: `dist`. La función SSR queda en `.netlify/`.
- Variables: ninguna es obligatoria. `GITHUB_TOKEN` es recomendable para no chocar con el límite de
  GitHub. `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN` solo harán falta cuando alguna ruta use la base.

## Configuración

Copia `.env.example` a `.env`. Todas las variables son opcionales.

| Variable | Uso |
|---|---|
| `TURSO_DATABASE_URL` | URL libSQL: `file:local.db` o `libsql://<base>.turso.io`. Solo la usa `npm run db:push`. |
| `TURSO_AUTH_TOKEN` | Token de Turso. Vacío con una base local. |
| `GITHUB_TOKEN` | Solo servidor. Sube el límite de la API de GitHub de 60 a 5000 peticiones por hora. |
| `CACHE_MAX_AGE` | Segundos de `Cache-Control` en las respuestas de la API. `0` = sin cabecera. |
| `CACHE_SWR` | Segundos de `stale-while-revalidate`. |
| `PUBLIC_CACHE_STALE_TIME` | Segundos que TanStack Query da por frescos los datos en el navegador (300 por defecto). |

No hay ninguna clave de IA: los insights con IA no están implementados (ver Límites).

## Estructura

```
src/
├── pages/            # Rutas Astro: inicio, /compare/[...libs], /explore, /api/[...route]
├── server/           # App Hono: routes/, services/ (npm-fetcher, bestofjs), middleware/
├── components/react/ # Islas React (tabla, búsqueda, gráficos, README, selector de idioma)
├── components/       # ThreeShader.astro: fondo animado del inicio
├── scripts/, shaders/# Efecto de tramado (Three.js + GLSL)
├── data/             # Categorías y comparaciones curadas (JSON)
├── i18n/, stores/    # Traducciones EN/ES y estado con Nanostores
└── lib/              # Cliente libSQL/Drizzle y configuración de React Query
scripts/              # bench-registry-mirrors.js: mide la latencia del registry y sus espejos
docs/                 # Documentación, diagrama e imágenes
```

## Pruebas

No hay pruebas automatizadas todavía. Lo verificado a mano para esta versión:

- `npm run build` termina sin errores, tanto con el adaptador Node como con el de Netlify.
- Con el servidor levantado sin ninguna variable de entorno, responden `/`, `/explore`,
  `/compare/zustand+jotai`, `/api/packages/search`, `/api/compare`, `/api/trends` y
  `/api/categories`.
- `npm run db:push` con `TURSO_DATABASE_URL=file:...` crea las 5 tablas.

## Límites

- **Proyecto en etapa temprana**, con un solo commit de desarrollo. Funciona la búsqueda, la
  comparación, las tendencias y la exploración; el resto es intención.
- **Insights con IA: no existen.** Hay un panel de análisis en la interfaz, pero la ruta
  `/api/ai/analyze` nunca llamó a un modelo (devolvía un texto fijo). Ahora responde 501,
  `/api/ai/status` indica `enabled: false` y el panel se oculta.
- **La base de datos no se usa.** Turso/Drizzle está configurado y el esquema existe, pero no hay
  lecturas ni escrituras. No hay comparaciones guardadas ni historial.
- **Depende de servicios de terceros sin acuerdo.** Algunos fallan o limitan: en las pruebas
  Bundlephobia respondió 403, PackagePhobia 429 y la página de Snyk tardó unos 10 s. npms.io
  devuelve versiones desactualizadas en la búsqueda (la tabla usa la del registry). La API de
  descargas de npm a veces devuelve 0 cuando se hacen muchas consultas seguidas.
- **Sin tiempos de espera.** Las llamadas externas no tienen timeout, así que una comparación puede
  tardar decenas de segundos si un servicio es lento.
- **Advertencia de hidratación de React (#418)** en el navegador, porque el idioma se elige en el
  cliente y el servidor renderiza en inglés.
- Las rutas `/api/categories/comparisons/trending` y `/api/categories/bestofjs/*` (Best of JS)
  existen pero la interfaz no las usa. Tampoco se usa `RetryButton`.
- Sin ordenar columnas, filtros ni exportación, aunque estaban en el diseño original.
- `npm audit --omit=dev` reporta vulnerabilidades en dependencias de Astro 5, Vite, Hono y Zod que
  piden actualizaciones mayores (Astro 7). No se hicieron.

## Autoría

Enrique Fernández Mora ([@bioodev](https://github.com/bioodev)). Construido con agentes de IA.

## Licencia

MIT. Ver [LICENSE](LICENSE). Los datos mostrados pertenecen a sus respectivas fuentes (npm, GitHub,
jsDelivr, Snyk, JSR, npm-compare, Best of JS).
