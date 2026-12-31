# Pendiente: fuentes y herramientas adicionales

Fecha: 2026-12-30. Estado: puntos 1, 2 y 3 ejecutados el 2026-12-30 (3 solo en este repo); el resto sigue propuesto.

Revisión de alternativas gratuitas a deps.dev. Criterio para npm-scout: la fuente debe ser gratuita,
sin clave y con CORS, o bien poder usarse en el build semanal (`scripts/build-snapshot.mjs`).
CORS verificado con curl el 2026-12-30.

## Para npm-scout

| Fuente | CORS | Qué aporta | Propuesta |
|---|---|---|---|
| **ecosyste.ms packages** (`packages.ecosyste.ms/api/v1/registries/npmjs.org/packages/<pkg>`) | `*` en 200 (el 429 sin CORS salía solo con el User-Agent por defecto de curl); repos.ecosyste.ms sí envía `*` | `dependent_packages_count` y `dependent_repos_count` (zustand: 11.413 paquetes, 713.120 repos), cantidad de mantenedores y versiones | **Prioridad alta.** Métrica nueva «Usado por». Pedirla en el build semanal para los paquetes curados y probar en el navegador con respaldo N/A. Respetar su límite de peticiones. |
| **ecosyste.ms repos** (`repos.ecosyste.ms/api/v1/hosts/GitHub/repositories/<owner>/<repo>`) | `*` | Estrellas, forks, `pushed_at` y archivado, sin el límite de 60/h de GitHub | **Prioridad media.** Tercer respaldo de estadísticas de repo (GitHub → deps.dev → ecosyste.ms) y aviso «repositorio archivado». |
| **GitHub Advisory Database** (`api.github.com/advisories?ecosystem=npm&affects=<pkg>`) | `*` | Avisos con severidad (critical, high…) | **Prioridad baja.** OSV ya incluye los avisos GHSA. Solo sirve para mostrar la severidad; consume el mismo cupo de 60/h de GitHub. |
| OSV.dev | `*` | Vulnerabilidades | Ya en uso. |
| OpenSSF Scorecard | `*` | Puntuación de seguridad | Ya en uso. |
| deps.dev | `*` | Proyecto, fechas, licencia | Ya en uso. Su API no pide clave. |
| Snyk / Socket | Requieren cuenta o clave | Riesgo de supply chain | **Descartado.** Rompe el modelo sin backend y sin secretos. |

## Para los repositorios propios (CI, no para la app)

Herramientas de línea de comandos o de CI. No sirven como fuente de npm-scout, pero sí para mantener
sanos los repos del portafolio:

- **OSV-Scanner** (Apache-2.0): `osv-scanner scan source -r .` en CI. Complementa `npm audit` y cubre
  varios ecosistemas (kinmaya, sello-libre, pine-sandbox).
- **Renovate** o **Dependabot**: PRs automáticas de actualización. Dependabot solo funciona en GitHub
  (los repos llegan por mirror desde Gitea, así que habría que fusionar los cambios en Gitea).
  Renovate puede correr contra Gitea.
- **Trivy**: dependencias, IaC y secretos en un solo escaneo; alternativa o complemento de gitleaks.
- **dependency-cruiser** (MIT): reglas de arquitectura de módulos en JS/TS. Útil si npm-scout crece.
- **OWASP Dependency-Check**: más pesado (Java); no aporta sobre OSV-Scanner para estos proyectos.

## Siguiente paso sugerido

1. [x] «Usado por» (ecosyste.ms) en el build semanal y en la tabla. CORS `*` en 200; el 429 de la prueba inicial era por el User-Agent de curl.
2. [x] Respaldo ecosyste.ms repos y aviso de repositorio archivado.
3. [~] OSV-Scanner en el CI: hecho en npm-scout (`.github/workflows/osv-scanner.yml`, `npm run audit:osv`, ver `docs/analisis/2026-12-30-osv-scanner.md`); pendiente en los demás repos del portafolio.
