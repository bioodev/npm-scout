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
- Acento índigo (`indigo-600`) sobre grises neutros; fondo `gray-50` en claro y `gray-950` en
  oscuro. El tramado del inicio usa `#a5b4fc` en claro y `#06b6d4` en oscuro.
- Íconos de lucide-react en cada fila de métrica.
- Insignias de color suave para el ganador de cada métrica y para el estado de mantenimiento.
- Esqueletos y spinners mientras cargan los datos.

## Tema e idioma

- El tema se decide antes de pintar (script en línea en `Layout.astro`) según `localStorage` o la
  preferencia del sistema, para evitar parpadeos. `ThemeToggle` lo cambia.
- El idioma se guarda en `localStorage` y se sincroniza con Nanostores. El servidor renderiza en
  inglés, lo que hoy provoca una advertencia de hidratación cuando el idioma es español.

## Pendiente

Ordenar por columna, filtros, columnas visibles, exportación, vista móvil revisada y las pestañas
del panel de IA (resumen, seguridad, alternativas), que hoy no tienen contenido.
