# Transiciones de página (ClientRouter)

Fecha: 2026-12-30. Referencia: el patrón de transiciones de otro proyecto personal (bioing), en su
versión más reciente: `ClientRouter`, fade puro corto en grupos con nombre, región `aria-live`,
foco al `<main>` y re-aplicación del tema tras el swap.

## Decisión

**Implementada.** Astro 5.18 (`ClientRouter` de `astro:transitions`), fade de 0,18 s al salir y 0,26 s
al entrar sobre `<main transition:name="contenido">` y `root`; sin movimiento; desactivado con
`prefers-reduced-motion` (`src/styles/transitions.css`). Navbar, pie y región de anuncio usan
`transition:persist`: no se vuelven a hidratar y el cambio de página se siente continuo.

## Pros

- Navegación sin recarga completa: se conservan el JS, las fuentes, la caché de TanStack Query y el
  estado de Nanostores; los datos ya consultados (búsquedas, paquetes) no se piden otra vez.
- La navbar no parpadea ni vuelve a hidratar (el idioma no vuelve a "en" por un instante).
- Accesibilidad: foco en `<main id="contenido">` y título anunciado en cada navegación.

## Riesgos y cómo se resolvieron

| Riesgo | Resolución |
|---|---|
| Islas `client:load` tras el swap | Las islas de la página entrante hidratan normalmente; las persistidas (navbar, pie) no se recrean. Verificado en navegador. |
| Idioma (Nanostores + `localStorage`) | El store vive en el módulo (no se reinicia). El swap copiaba `lang="en"` del HTML entrante: `page-transitions.ts` lo corrige en `astro:before-swap` y `astro:after-swap`. `useLanguage` sigue devolviendo `en` en el primer render de cada isla nueva (hidratación) y luego el idioma real. |
| Tema oscuro | El swap reemplaza los atributos de `<html>` (se perdía `.dark`). Se aplica sobre el documento entrante en `astro:before-swap` (antes de pintar) y de nuevo en `astro:after-swap`. Un `MutationObserver` no registró ningún cambio de clase durante las navegaciones. |
| Fondo animado (WebGL) | El módulo se evalúa una sola vez. `diamond-dithering.ts` crea todo en `init` (idempotente, evita un segundo canvas) y lo destruye en `astro:before-swap`: cancela `requestAnimationFrame`, quita listeners, desconecta el observer, libera geometría, material y renderer, fuerza `forceContextLoss` y retira el canvas. Se recrea en `astro:page-load` si la página tiene `#hero_bg`. Verificado: 1 canvas al volver al inicio y 0 llamadas a rAF por segundo en las demás páginas. |
| `/compare/` lee `location.pathname` | La isla de la página entrante se monta de nuevo y lee la URL nueva, así que cambiar de comparación recarga los datos (verificado agregando un paquete y con atrás del navegador). El título se fija al hidratar; el anuncio se lee 400 ms después. |
| Rewrite `/compare/*` | El router pide la URL real (`/compare/a+b`) y el hosting responde con `/compare/index.html` (200); funciona igual que una carga directa. |
| TanStack Query | El `queryClient` es de módulo y se conserva entre páginas (efecto positivo: caché compartida). |
| Navegaciones por `window.location.href` | Se cambiaron por `navigate()` de `astro:transitions/client` (buscador y quitar paquete); si no hubiera router, `navigate` cae a navegación completa. |

## Pendiente

- Prueba con teclado y lector de pantalla real del anuncio del título (solo se verificó el texto de la región).
- Si se añaden scripts globales nuevos, deben reiniciarse en `astro:page-load` y limpiarse en `astro:before-swap`.
