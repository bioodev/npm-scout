# Diseño (UI/UX)

## Principios

- **La tabla es el producto.** Cada paquete es una columna y cada métrica una fila, para leer de un
  vistazo quién gana en qué.
- **Datos, no adjetivos.** Las insignias (más estrellas, más popular, más usado en CDN, más
  reciente) salen de comparar valores, no de juicios.
- **Degradar sin romper.** Si una fuente falla, la celda muestra N/A y el resto de la tabla sigue.
- **Bilingüe desde el inicio.** Todo texto visible existe en inglés y español.

## Pantallas

- **Inicio (`/`)**: título, subtítulo, buscador con sugerencias y dos comparaciones populares.
  Al fondo, un tramado animado de diamantes que reacciona a los clics
  (ver [hero-dithering.md](hero-dithering.md)).
- **Comparación (`/compare/a+b+c`)**: encabezado con los paquetes, buscador para sumar otro, tabla
  comparativa y gráfico de tendencias. El encabezado incluye el menú «Compartir». Cada columna
  permite abrir el paquete en npm, ver su README en un modal o quitarlo. En móvil la tabla se
  desplaza en horizontal (`overflow-x-auto`).
- **Explorar (`/explore`)**: comparaciones destacadas, categorías y todas las comparaciones curadas.
- **Categoría (`/explore/<id>`)**: subcategorías con librerías consolidadas y en tendencia, y
  comparaciones recomendadas.

## Flujo principal

1. Escribir al menos 2 caracteres en el buscador.
2. Elegir un paquete de la lista, o pulsar Enter / «Comparar»: lleva a `/compare/<paquete>`.
   Si no existe, la lista muestra «No se encontró "x" en npm».
3. En la comparación, el buscador de cabecera dice «Agregar a la comparación» (ícono `Plus`); cada
   sugerencia muestra «+ Agregar» (o «Ya en la comparación», deshabilitada). La URL acumula
   `+<paquete>` y se puede compartir. Tope de 8 paquetes.

## Estilo visual

- Tailwind CSS 4 con `@tailwindcss/typography` para los README.
- Logo para documentos: `img/logo-card.svg` (brújula y wordmark en trazos sobre papel).
- Identidad "Explorador / brújula": logo de brújula cuya aguja es un caret `>` (`Logo.tsx`,
  `public/favicon.svg`) y wordmark `npm·scout` en JetBrains Mono; texto en Inter (ambas
  autohospedadas con `@fontsource-variable`). Eslogan: "Elige dependencias con datos, no con hype."
- Favicon: círculo musgo macizo con aguja `>` ámbar gruesa (legible a 16 px); variante oscura con
  `prefers-color-scheme`. Íconos PNG, maskable (zona segura) y `site.webmanifest` en `public/`.
- Open Graph 1200x630: papel con trama de puntos, logo, wordmark, eslogan y panel de comparación
  (sparklines y barras musgo/ámbar); las de página muestran paquetes con descargas semanales y estrellas.
  Textos OG en español (`og:locale` es_CL, alternativo en_US).
- Compartir: botón «Compartir» con menú (teclado, Esc, clic afuera) y diálogo QR; el QR es siempre
  oscuro sobre blanco para escanearse también en modo oscuro.
- Paleta como tokens en `src/styles/global.css` (variables `--c-*` que cambian con `.dark`, expuestas
  a Tailwind como `bg-paper`, `bg-surface`, `text-ink`, `text-primary`, `bg-accent`, `border-line`...).
  Claro: papel `#F4F1EA`, primario musgo `#2F5D50`, acento ámbar `#E8A33D`. Oscuro: fondo `#0F1714`,
  primario `#6FA595`, acento `#F0B457`. Contraste AA en texto y botones.
- Gráficos: musgo, ámbar, terracota, azul pizarra y oliva (`TrendChart`); el tramado del inicio usa
  musgo (`#2F5D50` claro, `#6FA595` oscuro).
- Íconos de Phosphor (`@phosphor-icons/react`, imports individuales) en filas de métrica, encabezados y
  categorías; peso `duotone` en los decorativos, color con tokens (musgo `text-primary`, ámbar
  `text-accent`). Sin emojis en la UI. El campo `icon` de `categories.json` es un nombre Phosphor que
  `CategoryIcon.tsx` resuelve con un mapa explícito (agregar ahí los íconos nuevos).
- Buscador: input y botón miden lo mismo (`h-12`, `rounded-xl`). Portada: botón «Comparar» (`Scales`);
  cabecera de comparación: «Agregar a la comparación» (`Plus`; «Agregar» bajo 640 px). Mientras busca
  (debounce o petición) aparece, solo si tarda más de 150 ms, un spinner dentro del input (derecha) y
  en el botón (`aria-busy`); con `prefers-reduced-motion` no gira. Una región `aria-live="polite"`
  anuncia «N resultados» o el aviso de no encontrado. Si la descarga semanal de una
  sugerencia es desconocida (`null`) se muestra "—", no 0.
- Insignias ámbar para el ganador de cada métrica y para el estado de mantenimiento.
- Esqueletos y spinners mientras cargan los datos.

## Layout y viewport

- `body` es `min-h-dvh flex flex-col`, `main` es `flex-1` y el footer queda siempre al fondo.
- La portada se ajusta a `100dvh` menos navbar y footer sin scroll (1280x800, 1440x900, 375x667,
  390x844): el hero ocupa el espacio sobrante y su tipografía y márgenes usan `clamp()` con `dvh`.
  El desplegable de sugerencias es `absolute` (z-50, alto máximo en `dvh`, scroll interno) y no
  empuja el layout. El fondo animado es `fixed inset-0` con `overflow-hidden`.
- Explorar y comparar hacen scroll normal; si el contenido es corto el footer queda al fondo.

## Transiciones de página

`ClientRouter` con fade de 0,18 s (salida) y 0,26 s (entrada) en `<main>` (`transition:name="contenido"`),
sin movimiento y desactivado con `prefers-reduced-motion` (`src/styles/transitions.css`). Navbar, pie
y región de anuncio persisten. Tras navegar, el foco va a `<main id="contenido" tabindex="-1">` y el
título se anuncia en `#anuncio-navegacion`. Análisis: [analisis/2026-12-30-transiciones-de-pagina.md](analisis/2026-12-30-transiciones-de-pagina.md).

## Tema e idioma

- El tema se decide antes de pintar (script en línea en `Layout.astro`) según `localStorage` o la
  preferencia del sistema, para evitar parpadeos. `ThemeToggle` lo cambia. Con `ClientRouter`, `.dark` y
  `lang` se reaplican sobre el documento entrante en `astro:before-swap` (`src/scripts/page-transitions.ts`).
- El idioma se guarda en `localStorage` y se sincroniza con Nanostores. El servidor renderiza en
  inglés; el hook `useLanguage` devuelve `en` hasta que la isla hidrata y luego aplica el idioma del
  usuario, así que el primer render coincide con el HTML del servidor y no hay error de hidratación
  (React #418). Consecuencia: en español puede verse un instante el texto en inglés al cargar.

## Pendiente

Ordenar por columna, filtros, columnas visibles y exportación. La vista móvil existe (tabla
desplazable, buscador compacto) pero no tiene un diseño propio por tarjetas.

## Capturas

Tema oscuro, menú Compartir y móvil (390 px):

![Menú Compartir abierto](img/compartir.png)

![Comparación en un móvil](img/movil.png)

Imagen Open Graph generada en el build para una comparación curada:

![Imagen Open Graph de la comparación de frameworks backend](img/og-ejemplo.png)

Categoría con la sección «En tendencia» (`/explore/state-management`):

![Categoría con la sección En tendencia](img/tendencias.png)

Comparación en tema oscuro:

![Comparación en tema oscuro](img/comparacion-oscuro.png)


## Accesibilidad (auditoría 2026-12-31)

- Skip link «Saltar al contenido» (`.skip-link`, visible con foco) hacia `<main id="contenido">`; la barra superior es `<header>` con un único `<nav>`.
- `ReadmeModal`: `role="dialog"`, `aria-modal`, Escape, trampa de foco y retorno del foco. `LanguageSelector`: menú con `aria-haspopup`/`aria-expanded`, flechas, Home/End y Escape; el nombre accesible empieza por el texto visible («ES, Idioma»).
- Fondo WebGL de la portada: `aria-hidden`, un solo fotograma con `prefers-reduced-motion`, en pausa con la pestaña oculta o fuera de vista.
- Comparación: esqueleto de altura estable (`TableSkeleton`, gráfico reservado a 300 px) para evitar CLS; controles del gráfico con `flex-wrap` (sin desbordamiento a 375 px).
- Números y fechas con el idioma de la UI (`toLocaleString(lang)`).
