# Auditoría web: npm-scout

Sitio: https://npm-scout.netlify.app · Código: `~/Desarrollo/npm-scout` (solo lectura; no se tocó el repo)
Fecha: 2026-12-31 · Reglas: Web Interface Guidelines de Vercel ((archivo local, no versionado)) + Lighthouse + trazas Chrome DevTools + revisión manual.
Las rutas de código son relativas a `src/`.

## Resumen ejecutivo

El sitio está en muy buen estado base: Lighthouse marca 100 en Accesibilidad, Buenas prácticas y SEO en portada, `/explore/` y la categoría. Hay un patrón de calidad visible (foco con `:focus-visible`, `ShareMenu` con ARIA correcta, anuncios en vivo, `motion-safe` en spinners, tokens de color con contraste AA).

Los problemas reales se concentran en:

1. **Página de comparación** (`/compare/hono+fastify+express/`): desbordamiento horizontal a 375 px, CLS 0.877 en escritorio (0.14 en móvil con CPU 4x) y LCP 4,7 s en móvil. El contenido llega tras una carga en cliente y empuja el pie.
2. **Sin `robots.txt` ni sitemap** (404) y sin página 404 propia.
3. **Sin skip link**, `<nav>` anidado, y animación WebGL de portada que ignora `prefers-reduced-motion`.
4. `ReadmeModal` sin semántica de diálogo (sin `role="dialog"`, Escape, trampa de foco ni nombre en el botón de cierre).

### Puntuaciones Lighthouse (Accesibilidad / Buenas prácticas / SEO)

| Página | Móvil | Escritorio |
|---|---|---|
| `/` | 100 / 100 / 100 | 100 / 100 / 100 |
| `/compare/hono+fastify+express/` | 98 / 100 / 100 | 98 / 100 / 100 |
| `/explore/` | 100 / 100 / 100 | 100 / 100 / 100 |
| `/explore/backend-apis/` | 100 / 100 / 100 | 100 / 100 / 100 |

Todas fallan `label-content-name-mismatch` (botón de idioma, ver H-08). `/compare/` además falla `heading-order`.

### Rendimiento (traza, móvil 375 px, CPU 4x, Fast 4G, caché ignorada)

| Página | LCP | CLS | Nota |
|---|---|---|---|
| `/` | 1,18 s | 0,03 | TTFB 175 ms; render delay 1,0 s |
| `/compare/hono+fastify+express/` | **4,71 s** | **0,14** | 96 % es retraso de render (4,5 s): el H1 se pinta tras hidratar |
| `/explore/` | 0,95 s | 0,06 | |
| `/explore/backend-apis/` | 1,17 s | 0,00 | |

Lighthouse escritorio en `/compare/...` reporta CLS 0,877 (auditoría "agentic-browsing"/CLS; score 0,03). Reportes en (archivo local, no versionado).

---

## Hallazgos

### Crítico

Ninguno.

### Alto

(H-03 y H-04 son de SEO; severidad Alto por impacto en indexación y en previsualizaciones compartidas.)

**H-01 · CLS alto y desbordamiento horizontal en `/compare/*` (móvil y escritorio)**
- Evidencia: Lighthouse escritorio CLS 0,877; traza móvil CLS 0,14 (el cluster principal, 0,134, mueve el `<footer>` a los 4,6 s). A 375 px, `documentElement.scrollWidth` = 427 > 375: hay scroll horizontal de página.
- Dónde: `components/react/CompareApp.tsx:21-27` (solo un spinner hasta hidratar, luego aparece tabla + gráfico y empuja el pie); `components/react/TrendChart.tsx:222` (`flex items-center justify-between mb-4` sin `flex-wrap`: conmutador + botón Exportar miden 294 px y terminan en x=427); `components/react/ComparisonTable.tsx:103` (otro spinner sin reserva de altura).
- Regla: WIG "Avoid unwanted scrollbars… fix content overflow"; Core Web Vitals (CLS).
- Impacto: salto visual y scroll lateral en la página principal del producto.
- Arreglo: añadir `flex-wrap gap-2` en `TrendChart.tsx:222`; reservar `min-h-[…]` (esqueleto) para tabla y gráfico en `CompareApp.tsx`/`ComparisonTable.tsx:103`; reservar altura del contenedor `chartContainerRef` (`TrendChart.tsx:294`).

**H-02 · LCP de 4,7 s en `/compare/*` en móvil**
- Evidencia: traza; el elemento LCP es el `<h1 class="text-3xl font-bold text-ink">` (`CompareHeader.tsx:15`), que solo existe tras `useEffect` → `setPackages` (`CompareApp.tsx:15-19`). Render delay 4.540 ms de 4.714 ms.
- Regla: rendimiento / LCP.
- Impacto: la ruta más compartida tarda >4 s en mostrar su título. Las comparaciones curadas están prerenderizadas pero el HTML estático solo incluye el spinner.
- Arreglo: para rutas prerenderizadas (`pages/compare/[...pkgs].astro:34-43`) pasar los paquetes por props a `CompareApp` y renderizar `CompareHeader` en el servidor; para `/compare/` genérica, leer la URL de forma síncrona si `window` existe, o mostrar un H1 estático.

**H-03 · Sin `robots.txt` ni `sitemap` y sin 404 propia**
- Evidencia: `curl` → `/robots.txt` 404, `/sitemap.xml` 404; `/nonexistent` devuelve la página 404 por defecto de Netlify ("Page not found"). No hay `public/robots.txt` ni `@astrojs/sitemap` (`astro.config.mjs`). Lighthouse no lo penaliza (acepta 404), pero los buscadores no descubren las rutas prerenderizadas (`/explore/*`, `/compare/<curadas>/`).
- Regla: revisión SEO.
- Impacto: indexación peor; sin guía de rastreo.
- Arreglo: `npx astro add sitemap`; `public/robots.txt` con `Sitemap: https://npm-scout.netlify.app/sitemap-index.xml`; crear `src/pages/404.astro` con `Layout`.

**H-04 · `/compare/<cualquier>` comparte canonical y OG genéricos**
- Evidencia: `/compare/react+vue+svelte` y `/compare/zod+yup` devuelven `<link rel="canonical" href=".../compare/">`, `og:image` = `/og.png` y `<title>Compare | npm Scout</title>` (regla `_redirects` → `/compare/`). Solo las comparaciones curadas (p. ej. `/compare/hono+fastify+express/`) tienen metas propias. El enlace de portada `Hero.tsx:57-59` apunta a `/compare/react+vue+svelte` sin barra final y cae en el caso genérico.
- Regla: SEO/OG. Impacto: previsualizaciones de redes iguales para todo lo no curado; todas las URLs dinámicas canonicalizan a `/compare/`.
- Arreglo: enlazar desde la portada solo a URLs curadas con barra final (verificado: ni `react+vue+svelte` ni `express+fastify+hono`, los dos enlaces de `Hero.tsx:57-59`, están en `data/curated-comparisons.json`; `hono+fastify+express` sí) y/o prerenderizar más combinaciones populares.

**H-05 · Sin skip link y `<nav>` anidado**
- Evidencia: el primer elemento enfocable es el logo (`npm Scout`); no hay `a[href^="#"]` en el documento. `Navbar.tsx:10` (`<nav>`) contiene otro `<nav>` en `Navbar.tsx:16` (verificado: `nav nav` existe).
- Regla: WIG "include skip link for main content"; HTML semántico.
- Impacto: usuarios de teclado recorren navbar en cada página (la navbar persiste con ClientRouter).
- Arreglo: en `layouts/Layout.astro` antes del `Navbar` (línea 99): `<a href="#contenido" class="sr-only focus:not-sr-only …">Saltar al contenido</a>` (el `<main id="contenido" tabindex="-1">` ya existe, línea 100). Cambiar el `<nav>` externo de `Navbar.tsx:10` por `<header>`.

**H-06 · Animación WebGL ignora `prefers-reduced-motion` y no se pausa**
- Evidencia: `scripts/diamond-dithering.ts:89-93` bucle `requestAnimationFrame` incondicional; `grep` no encuentra `prefers-reduced-motion` en ese archivo. `transitions.css` sí lo respeta, pero el shader no. El `<canvas>` tampoco tiene `aria-hidden` (se crea en `:25`, se añade en `:40`).
- Regla: WIG "Honor prefers-reduced-motion", "Muted decorative loops must stop under prefers-reduced-motion".
- Impacto: movimiento continuo de pantalla completa en portada; consumo de GPU/batería (también en pestañas ocultas).
- Arreglo: si `matchMedia('(prefers-reduced-motion: reduce)').matches`, renderizar un solo frame y no iniciar el bucle; pausar en `document.hidden`; `canvas.setAttribute('aria-hidden','true')`.

**H-07 · `ReadmeModal` sin semántica de diálogo**
- Evidencia: `components/react/ReadmeModal.tsx:22` overlay `div` sin `role="dialog"`/`aria-modal`/`aria-labelledby`; sin manejo de Escape ni trampa/retorno de foco; botón de cierre `:34-39` sin `aria-label` (icono `X` sin `aria-hidden`); `overscroll-behavior: contain` ausente en el área con scroll (`:42`). Lo abre el botón de `ComparisonTable.tsx:207`.
- Regla: WIG "Icon-only buttons need aria-label", "overscroll-behavior: contain in modals", foco.
- Impacto: lector de pantalla y teclado no pueden usar el README con normalidad.
- Arreglo: usar `<dialog>` con `showModal()` (da foco, Escape y aislamiento nativos) o añadir los atributos y un manejador de Escape; `aria-label={t.close}` en el botón; `overscroll-contain` en `:42`.

**H-08 · Nombre accesible del selector de idioma no contiene el texto visible (fallo Lighthouse en todas las páginas)**
- Evidencia: `LanguageSelector.tsx:49` `aria-label="Select Language"` mientras el texto visible es `ES`/`EN` (`:52`). Regla axe `label-content-name-mismatch` falla en las 4 páginas. Además el `aria-label` está en inglés aunque la UI esté en español, y falta `aria-expanded`/`aria-haspopup` (`:46-48`) y cierre con Escape (el menú solo cierra con `mousedown` fuera, `:22`).
- Regla: WIG "Icon-only buttons need aria-label", nombres accesibles (WCAG 2.5.3).
- Arreglo: `aria-label={`${lang.toUpperCase()}, ${t.language}`}` o quitar `aria-label` y dejar `<span class="sr-only">`; añadir `aria-expanded={isOpen}` y `onKeyDown` Escape.

### Medio

**M-01 · Orden de encabezados en `/compare/*`**: `h1` (`CompareHeader.tsx:15`) salta a `h3` en `TrendChart.tsx:223` (Lighthouse `heading-order`). Cambiar a `h2`. (En categoría, `PackageList.tsx:208` repite `h3` bajo el `h3` de la subcategoría de `[category].astro:100`: conviene `h4`.)

**M-02 · Botones solo-icono con `title` en vez de `aria-label`**: `ComparisonTable.tsx:201` (npm), `:210` (README), `:217` (eliminar); `title` no es un nombre fiable en táctil. Añadir `aria-label` y `aria-hidden="true"` a los iconos (83 SVG sin `aria-hidden` en la página de comparación). Tamaños 16×16 y 28×28 (< 44 px; ver M-05).

**M-03 · Conmutador de métrica sin estado accesible**: `TrendChart.tsx:230-247` botones sin `aria-pressed`. Menú Exportar (`:252-290`): sin `aria-expanded`, sin Escape, sin foco gestionado; fondo `fixed inset-0` (`:264`) como cierre. El gráfico (`:294`, contenedor del lightweight-charts) no tiene alternativa textual (resumen o tabla). `Sparkline.tsx:41` SVG sin `role="img"`/`aria-label`.

**M-04 · `ThemeToggle` y textos en inglés fijo con UI bilingüe**: `ThemeToggle.tsx:40` `aria-label="Toggle theme"`; `ThemeToggle.tsx:33` y `Footer.tsx:23` placeholders SSR; `Footer.tsx` renderiza dos pies distintos (SSR en inglés, cliente traducido), lo que contribuye a CLS 0,06 en `/explore/`. `PackageList.tsx:235` "Trending", `[category].astro:110,122` "Consolidated/Trending Libraries", `CategoryCard.tsx:38` "subcategories", `explore.astro:13,21-22` y `ExploreHero.tsx:14` "NPM Packages" sin traducir. Usar `t.*` y `translate="no"` solo para nombres de marca/paquetes.

**M-05 · Objetivos táctiles < 44 px** (a 375 px, 17 en `/explore/`): botón idioma 82×36, tema 36×36, "Ver Comparación" 140×20 (×~12), enlace Bioodev 55×17, "Explorar" 64×24; en comparación: README/eliminar 28×28, "Ver en NPM" 16×16, "Actualizar datos" 139×30, enlaces de recursos 216×20. WCAG 2.5.8 exige ≥ 24 px; las filas de 20 px y el enlace de 16 px lo incumplen. Añadir `min-h-11 min-w-11` o padding (`p-2.5`).

**M-06 · Input de búsqueda y borde de campos**: `PackageSearch.tsx:140` `type="text"` sin `name`, sin `spellCheck={false}`, sin `inputMode`/`enterKeyHint`; `:151` `outline-none` + `focus:ring-2` (aceptable, pero usa `:focus` y `transition-all`); lista de resultados sin patrón combobox (`role="listbox"`, `aria-expanded`), sin Escape (`:110-114` solo cierra con clic fuera). Borde `border-line` contra `bg-surface` mide 1,45:1 en claro y 1,26:1 en oscuro (< 3:1 de WCAG 1.4.11). Usar un token de borde más oscuro para inputs.

**M-07 · Formato de números y fechas sin locale explícito**: `PackageSearch.tsx:206`, `ComparisonTable.tsx:262-331,363,406,418` usan `toLocaleString()`/`toLocaleDateString()` sin locale (varía por navegador, no sigue el idioma elegido en la UI); `TrendingSection.tsx:13` fija `en-US`. Usar `Intl.NumberFormat(lang)`/`Intl.DateTimeFormat(lang)` con el idioma del store.

**M-08 · Sin cabeceras de caché/seguridad ni `preload` de fuentes**: `curl -I` → `cache-control: public,max-age=0,must-revalidate` también para `/_astro/*.css` hasheado; solo HSTS (sin `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors`/CSP). `netlify.toml` no define `[[headers]]`. Tampoco hay `<link rel="preload" as="font">` (Inter/JetBrains vía fontsource en CSS). Añadir `[[headers]]` con `/_astro/*` `immutable`, y cabeceras de seguridad básicas.

**M-09 · Estados de carga sin anuncio**: spinners `CompareApp.tsx:24`, `ComparisonTable.tsx:103` sin `role="status"` ni texto ("Loading…"); `ReadmeModal` sin estado de carga.

### Bajo

**B-01 · `viewport` incompleto**: `Layout.astro:63` `content="width=device-width"` sin `initial-scale=1` (no bloquea zoom; correcto en lo esencial). Añadirlo por consistencia.

**B-02 · `color-scheme` y `theme-color` únicos**: `global.css` no declara `color-scheme: light dark` (barras de scroll, inputs nativos claros en modo oscuro) y `Layout.astro:44` solo tiene `theme-color` #2F5D50. Añadir `color-scheme` en `:root`/`.dark` y dos `theme-color` con `media`.

**B-03 · `hover:scale-105` y `transition-all`**: `CategoryCard.tsx:25` (`transition-all duration-300 hover:scale-105`), `PackageList.tsx:219`, `TrendingSection.tsx:35`, `ComparisonSuggestion.tsx:25`, `PackageSearch.tsx:151`. Listar propiedades; envolver el escalado en `motion-safe:`.

**B-04 · `touch-action`/`-webkit-tap-highlight-color` no definidos** (WIG Touch): añadir `touch-action: manipulation` en botones/enlaces globales.

**B-05 · `lang` estático `en` en el HTML servido**: `Layout.astro:40` sirve `lang="en"` y un script lo corrige antes de pintar (`:71-78`); correcto para usuarios, pero rastreadores y la página sin JS ven `en` con contenido bilingüe. Aceptable por diseño; documentarlo.

**B-06 · Eliminar paquete sin deshacer**: `ComparisonTable.tsx:112-115` navega de inmediato; es reversible por URL/atrás, riesgo bajo.

**B-07 · `og:locale` es_CL mientras `<html lang>` se resuelve a `en`/`es`**: coherente, pero `description` (`Layout.astro:20-21`) está en inglés y `og:description` en español; unificar según idioma objetivo.

---

## Ya cumple

- Lighthouse 100/100/100 en `/`, `/explore/` y categoría; 98 en comparación.
- `<html lang>` se resuelve antes de pintar (`Layout.astro:71-78`) y se reaplica en transiciones (`scripts/page-transitions.ts:31-40`).
- Foco: `:focus-visible` global con contorno de 2 px (`global.css:334-337`); orden de tabulación lógico en portada (logo, Inicio, Explorar, idioma, tema, buscador, enlaces) verificado con teclado; foco movido a `<main id="contenido" tabindex="-1">` y anuncio del título tras cada navegación (`page-transitions.ts:44-52`).
- Contraste: calculado con los tokens (`global.css:255-301`): texto `ink`/`muted`/`primary`/`ok`/`bad`/`warn` ≥ 4,9:1 sobre `paper` y `surface` en claro y oscuro; solo `subtle` sobre `sunken` en claro baja a 4,46:1.
- `prefers-reduced-motion`: las transiciones de página lo respetan (`transitions.css`), los spinners usan `motion-safe:animate-spin` (`PackageSearch.tsx:25`).
- `ShareMenu.tsx`: menú con `aria-haspopup`, `aria-expanded`, roles `menu`/`menuitem`, Escape, flechas, devolución de foco y diálogo QR con `aria-labelledby`.
- Búsqueda: región `role="status" aria-live="polite"` para resultados (`PackageSearch.tsx:179`), `aria-label` en el input, `autoComplete="off"`, iconos con `aria-hidden`.
- Metas SEO/OG completas: `description`, `canonical`, `og:*` con tamaño y `alt`, `twitter:card`; imágenes OG verificadas con 200 `image/png`: `/og.png` (54 559 B), `/og/explore/backend-apis.png`, `/og/compare/backend-frameworks.png`. Manifest, `apple-touch-icon` y `favicon.svg` responden 200.
- Sin desbordamiento horizontal a 375 px en `/`, `/explore/`, categoría (`scrollWidth` = 375).
- Sin `user-scalable=no`, sin `onPaste`, sin `<div onClick>`, sin `<img>` sin dimensiones (no hay imágenes en el DOM).
- Redirect `/explore` → `/explore/` (301) y `_redirects` bien documentado.
- Cierre de recursos WebGL al navegar (`diamond-dithering.ts:121-134`).

## Arreglos rápidos (< 15 min)

1. `flex-wrap gap-2` en `TrendChart.tsx:222` (elimina el scroll horizontal a 375 px).
2. Skip link en `Layout.astro` (antes de `Navbar`, apuntando a `#contenido`).
3. `Navbar.tsx:10` `<nav>` externo → `<header>`.
4. `public/robots.txt` + `@astrojs/sitemap` + `src/pages/404.astro`.
5. `aria-label` + `aria-hidden` en botones solo-icono de `ComparisonTable.tsx:201,210,217` y en `ReadmeModal.tsx:34-39`.
6. `LanguageSelector.tsx:49`: nombre accesible que incluya "ES"/"EN" y `aria-expanded`.
7. `TrendChart.tsx:223` `h3` → `h2`.
8. Reduced-motion en `diamond-dithering.ts` (un frame estático) y `aria-hidden` del canvas.
9. `viewport` con `initial-scale=1` y `color-scheme: light dark` en `global.css`.
10. `[[headers]]` en `netlify.toml` (`/_astro/*` immutable, `X-Content-Type-Options`, `Referrer-Policy`).
11. `aria-pressed` en el conmutador de métricas (`TrendChart.tsx:230,239`).
12. `motion-safe:hover:scale-105` en `CategoryCard.tsx:25`.

## Metodología y límites

- Lighthouse (navegación, móvil y escritorio) con `chrome-devtools`; trazas con emulación 375×812 móvil, CPU 4x, Fast 4G, caché ignorada. Lighthouse y trazas se ejecutaron sobre producción.
- Teclado, foco, contraste calculado con los tokens, 375 px, objetivos táctiles y `lang` verificados en navegador; contraste claro/oscuro calculado (no se capturó cada pantalla).
- El iframe del "badge" de Netlify aparece en la traza de comparación (`nl-badge-frame`); no pertenece al código del proyecto y se excluyó del análisis.
- El filtrado de WIG se aplicó sobre los archivos de `src/` indicados; `ComparisonTable.tsx` (535 líneas) se revisó por patrones y secciones clave, no línea a línea.


---

## Estado tras las correcciones (2026-12-31)

Commits locales (sin push): `fix(compare): esqueleto...` (H-01, H-02, M-01 parcial, M-02, M-09 en la tabla), `feat(seo): robots.txt, sitemap...` (H-03, H-04, H-05, B-01, B-02, B-04), `feat(a11y): fondo WebGL...` (H-06, H-07, H-08, M-04 tema), `fix(a11y,i18n): formato por idioma...` (M-03, M-04, M-06 parcial, M-07, M-08, B-03).

| Hallazgo | Estado |
|---|---|
| H-01 CLS y desbordamiento | Corregido: `flex-wrap`, esqueleto y gráfico con altura reservada. `scrollWidth` = 375 |
| H-02 LCP `/compare/*` | Corregido en curadas (h1 y tabla en HTML estático); genérica con h1 neutro estático |
| H-03 robots/sitemap/404 | Corregido (sitemap propio, sin `@astrojs/sitemap`) |
| H-04 canonical/OG | Portada y sugerencias enlazan a curadas con barra final; la genérica `/compare/` queda `noindex` con canonical `/compare/` |
| H-05 skip link / nav anidado | Corregido |
| H-06 WebGL | Corregido (verificado: 0 rAF con reduced-motion) |
| H-07 ReadmeModal | Corregido (verificado con teclado) |
| H-08 selector de idioma | Corregido |
| M-01 | `h3`->`h2` en TrendChart y `h4` en PackageList |
| M-02 | Corregido (`aria-label` y `aria-hidden`) |
| M-03 | `aria-pressed`, `aria-expanded`, Escape y `role="img"` en gráfico y Sparkline; falta foco gestionado en el menú Exportar |
| M-04 | Corregido (tema, pie sin doble render, textos de explore y listas); quedan `[category].astro` títulos y `explore.astro` subtítulo |
| M-05 | Parcial: idioma y tema a 44 px, cierre del modal; resto pendiente |
| M-06 | Parcial: `name`, `spellCheck`, `enterKeyHint`, Escape; pendiente patrón combobox y contraste del borde |
| M-07 | Corregido |
| M-08 | Corregido salvo `preload` de fuentes |
| M-09 | Corregido en tabla (`role="status"`) |
| B-01, B-02, B-03, B-04 | Corregidos |
| B-05, B-06, B-07 | Sin cambios (por diseño / bajo riesgo) |

Medición local (móvil 375 px, CPU 4x, Fast 4G): `/compare/hono+fastify+express/` LCP 4,71 s -> 0,83 s, CLS 0,14 -> 0,03; genérica (`react+vue+svelte`) LCP 2,8 s, CLS 0,00. Lighthouse: accesibilidad 100 en curada, genérica y portada (la genérica marca SEO 66 por el `noindex` intencional). Escritorio curada: CLS 0,877 -> 0,13 en una pasada y < 0,1 en otra (varía con la llegada de datos en vivo, que reajusta filas de la tabla).
