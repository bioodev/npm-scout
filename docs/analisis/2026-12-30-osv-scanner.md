# Escaneo OSV-Scanner de npm-scout

Fecha: 2026-12-30. Herramienta: osv-scanner v2.8.1. Comando: `osv-scanner scan source -r .`
(`npm run audit:osv`). Alcance: `package-lock.json` (502 paquetes).

## Resultado

7 paquetes afectados por 29 vulnerabilidades (1 crítica, 8 altas, 17 medias, 3 bajas). Todas tienen
versión corregida, pero ninguna se resuelve con un parche o minor sin ruptura.

| Paquete | Versión | Vulnerabilidades | Corrección | Quién lo trae |
|---|---|---|---|---|
| astro | 5.18.2 | 13 (hasta 9,8 crítica) | 6.x o 7.x (la 5.18.2 es la última 5.x) | dependencia directa |
| sharp | 0.34.5 | 3 (hasta 8,9) | 0.35.x | astro |
| zod | 3.25.76 | 1 (8,2) | 4.6.6 (mayor) | astro |
| domutils | 3.2.2 | 6 (hasta 7,5) | 4.1.0 (mayor) | astro > svgo > css-select |
| css-what | 7.0.0 | 3 (5,3) | 8.1.0 (mayor) | astro > svgo |
| esbuild | 0.27.7 | 1 (2,5) | 0.28.1 | astro; `vite` trae 0.25.12 |
| postcss-selector-parser | 6.0.10 | 2 (5,9) | 6.1.5 / 6.1.6 | `@tailwindcss/typography` (versión fija `6.0.10`) |

`npm audit` coincide en lo esencial (11 avisos, 1 crítico, 5 altos): `npm audit fix --force` pide saltar a
astro 7.

## Decisión

No se aplicó ninguna actualización:

- Todo lo grave viene de astro, que solo se corrige con un salto mayor (5 a 6 o 7) que además arrastra
  `@astrojs/react` (7.x). Es una migración, no un parche.
- `npm update postcss-selector-parser` no cambia nada: `@tailwindcss/typography` lo fija en `6.0.10`.
  Se corrige cuando ese plugin suba su dependencia.
- Contexto de riesgo: el sitio es 100 % estático; astro, sharp, svgo y esbuild se usan solo en el build
  y en `dev`, no se publican ni se ejecutan en el servidor de producción. Aun así conviene migrar.

## Pendiente

- Migrar a Astro 6/7 y `@astrojs/react` 7 (revisar la guía de migración; el proyecto no tiene pruebas
  automatizadas, así que verificar con build y navegador).
- Reescanear tras la migración y fijar un umbral en CI si se quiere bloquear (`fail-on-vuln`).
- El workflow de CI reporta estos hallazgos sin fallar (ver sección CI).

## CI

`.github/workflows/osv-scanner.yml` usa el workflow reutilizable oficial
`google/osv-scanner-action` (v2.8.1):

- En push a la rama principal, cada lunes y a mano: escanea y reporta **sin fallar**, porque los
  avisos restantes (tabla de abajo) están aceptados hasta hacer las actualizaciones mayores.
- En PR: **falla solo si el cambio introduce vulnerabilidades nuevas** frente a la rama base.
- Los resultados se suben a *Security > Code scanning* solo si el repositorio es público (en
  privados eso exige GitHub Advanced Security).

