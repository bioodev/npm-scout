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
  comparativa, gráfico de tendencias y, si la IA estuviera activa, el panel de análisis. Cada
  columna permite abrir el paquete en npm, ver su README en un modal o quitarlo.
- **Explorar (`/explore`)**: comparaciones destacadas, categorías y todas las comparaciones curadas.
- **Categoría (`/explore/<id>`)**: subcategorías con librerías consolidadas y en tendencia, y
  comparaciones recomendadas.

## Flujo principal

1. Escribir al menos 2 caracteres en el buscador.
2. Elegir un paquete de la lista: lleva a `/compare/<paquete>`.
3. Usar el buscador de la página de comparación para sumar más paquetes; la URL acumula
   `+<paquete>` y se puede compartir.

## Estilo visual

- Tailwind CSS 4 con `@tailwindcss/typography` para los README.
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
- Buscador: input y botón "Buscar" miden lo mismo (`h-12`, `rounded-xl`). Si la descarga semanal de una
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

## Tema e idioma

- El tema se decide antes de pintar (script en línea en `Layout.astro`) según `localStorage` o la
  preferencia del sistema, para evitar parpadeos. `ThemeToggle` lo cambia.
- El idioma se guarda en `localStorage` y se sincroniza con Nanostores. El servidor renderiza en
  inglés, lo que hoy provoca una advertencia de hidratación cuando el idioma es español.

## Pendiente

Ordenar por columna, filtros, columnas visibles, exportación, vista móvil revisada y las pestañas
del panel de IA (resumen, seguridad, alternativas), que hoy no tienen contenido.
