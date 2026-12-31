import { useStore } from '@nanostores/react';
import { useEffect, useState } from 'react';
import { languageStore, type Language } from '../stores/languageStore';

export const translations = {
    en: {
        // General
        appName: "npm Scout",
        loading: "Loading...",
        error: "Error",
        and: "and",
        description: "Description",

        // Search
        searchPlaceholder: "Search packages (e.g. react, vue, svelte)...",
        searchButton: "Search",
        popular: "Popular:",
        comparing: "Comparing",
        packagesWord: "Packages",
        language: "Language",
        closeDialog: "Close",
        toggleTheme: "Toggle theme",
        notFoundTitle: "Page not found",
        notFoundText: "The page you are looking for does not exist or was moved.",
        downloadsPerWeek: "downloads/week",
        perYear: "/ year",

        // Home
        home: "Home",
        heroTitle: "Pick dependencies on data,",
        heroTitleHighlight: "not hype.",
        heroSubtitle: "Compare npm packages side by side: weekly downloads, bundle size, OpenSSF Scorecard health, known vulnerabilities and download trends.",
        tagline: "Pick dependencies on data, not hype.",

        // Comparison Table
        metrics: {
            downloads: "Downloads",
            cdnHits: "CDN Hits",
            dependents: "Used by",
            stars: "Stars",
            bundleSize: "Bundle Size",
            maintenance: "Maintenance",
            lastUpdate: "Last Update",
            license: "License",
            openIssues: "Open Issues",
            scorecard: "OpenSSF Scorecard",
            vulnerabilities: "Vulnerabilities",
            minGzip: "Bundle (min+gzip)",
            publishedSize: "Published Size",
            version: "Latest Release",
            jsr: "JSR Score",
            links: "Links"
        },
        badges: {
            mostPopular: "Most Popular",
            mostUsed: "Most Used",
            mostStarred: "Most Starred",
            smallest: "Smallest",
            mostRecent: "Most Recent",
            mostActive: "Most Active",
            safest: "Safest"
        },
        tooltips: {
            downloads: "Weekly downloads from NPM registry",
            cdnHits: "Yearly hits from jsDelivr CDN",
            dependents: "Packages and repositories that depend on it (ecosyste.ms)",
            stars: "GitHub repository stars",
            bundleSize: "Minified + Gzipped size",
            maintenance: "Based on the date of the latest published version",
            scorecard: "OpenSSF Scorecard security score (0-10) of the GitHub repository",
            vulnerabilities: "Known vulnerabilities (OSV) affecting the latest version",
            minGzip: "Size of the package when bundled, minified and gzipped (bundlejs)",
            publishedSize: "Size of the published files on npm, without dependencies"
        },

        // Trend Chart
        trendsTitle: "Historical Trends",
        export: "Export",
        exportPng: "Export as PNG",
        exportSvg: "Export as SVG",
        exportCsv: "Export as CSV",


        // Footer
        builtWith: "Built with",
        developedBy: "Developed by",

        // New Additions
        metric: "Metric",
        perMonth: "/ month",
        perWeek: "/ week",
        gzip: "gzip",
        minified: "minified",
        open: "open",
        closed: "closed",
        noPrs: "No PRs",
        noIssues: "No issues",
        goBack: "Go back to search",
        noPackages: "No packages to compare.",
        share: {
            button: "Share",
            menu: "Share options",
            native: "Share...",
            copyLink: "Copy link",
            copied: "Copied",
            copyFailed: "Could not copy. Select and copy the link:",
            qr: "QR code",
            qrTitle: "QR code",
            qrHint: "Scan it with your phone camera to open this page.",
            qrDownload: "Download PNG",
            qrError: "Could not generate the QR code.",
            close: "Close",
            on: "Share on",
            comparing: "Comparing"
        },
        removePackage: "Remove package",
        viewReadme: "View README",
        viewOnNpm: "View on npm",
        notAvailable: "N/A",
        status: {
            active: "Active",
            inactive: "Inactive",
            stable: "Stable",
            recentUpdate: "Recent Update"
        },
        poweredBy: "Experimental",
        readme: "README",
        noReadme: "No README available for this package.",

        // Explore Page
        explore: "Explore",
        exploreTitle: "Explore NPM Packages",
        exploreSubtitle: "Discover the best libraries for your next project. Browse by category or search for specific packages.",
        categories: "Categories",
        featuredComparisons: "Featured Comparisons",
        allCuratedComparisons: "All Curated Comparisons",
        browseByCategoryTitle: "Browse by Category",
        recommendedComparisons: "Recommended Comparisons",
        librariesBySubcategory: "Libraries by Subcategory",
        viewComparison: "View Comparison",
        consolidatedLibraries: "Consolidated Libraries",
        trendingLibraries: "Trending Libraries",
        subcategories: "Subcategories",
        browseCategory: "Browse Category",

        // Package Metadata
        tags: "Tags",
        unpackedSize: "Unpacked Size",
        totalFiles: "Total Files",
        lastPublish: "Last Publish",
        exploreTag: "Explore packages with this tag",
        // Static site additions
        searchPlaceholderShort: "Search packages...",
        refreshData: "Refresh data",
        refreshing: "Refreshing...",
        loadError: "Could not load the comparison data. Please try again.",
        packageUnavailable: "Not found or the registry did not respond:",
        noVulnerabilities: "None known",
        vulnerabilitiesCount: "known",
        snapshotFrom: "Reference data from",
        readmeLoading: "Loading README...",
        githubQuotaNote: "Stars come from deps.dev or ecosyste.ms when the GitHub quota is exhausted.",
        dependentPackages: "packages",
        dependentRepos: "repos",
        archivedRepo: "Archived repository",
        archivedRepoHint: "The maintainers set the repository to read-only: it receives no further changes.",
        trendingNow: "Trending",
        trendingSubtitle: "Fastest-growing packages by npm downloads (last 4 weeks vs. the previous 4). Updated weekly.",
        trendingDownloadsGrowth: "downloads",
        trendingStarsDelta: "stars since last snapshot",
        trendingWeekly: "weekly downloads",
        trendingCompare: "Compare",
        compareButton: "Compare",
        addToComparison: "Add to comparison",
        addShort: "Add",
        addPlaceholder: "Add a package to the comparison...",
        addPlaceholderShort: "Add a package...",
        addAction: "Add",
        alreadyInComparison: "Already in the comparison",
        maxPackagesReached: "Maximum of {n} packages",
        notFoundOnNpm: 'No "{q}" found on npm',
        alreadyAddedNotice: '"{q}" is already in the comparison',
        resultsCount: "{n} results",
        resultsOne: "1 result",
        searching: "Searching..."
    },
    es: {
        // General
        appName: "npm Scout",
        loading: "Cargando...",
        error: "Error",
        and: "y",
        description: "Descripción",

        // Search
        searchPlaceholder: "Buscar paquetes (ej. react, vue, svelte)...",
        searchButton: "Buscar",
        popular: "Popular:",
        comparing: "Comparando",
        packagesWord: "Paquetes",
        language: "Idioma",
        closeDialog: "Cerrar",
        toggleTheme: "Cambiar tema",
        notFoundTitle: "Página no encontrada",
        notFoundText: "La página que buscas no existe o se movió.",
        downloadsPerWeek: "descargas/sem",
        perYear: "/ año",

        // Home
        home: "Inicio",
        heroTitle: "Elige dependencias con datos,",
        heroTitleHighlight: "no con hype.",
        heroSubtitle: "Compara paquetes npm lado a lado: descargas semanales, tamaño del bundle, salud según OpenSSF Scorecard, vulnerabilidades conocidas y tendencias de descarga.",
        tagline: "Elige dependencias con datos, no con hype.",

        // Comparison Table
        metrics: {
            downloads: "Descargas",
            cdnHits: "Hits CDN",
            dependents: "Usado por",
            stars: "Estrellas",
            bundleSize: "Tamaño Bundle",
            maintenance: "Mantenimiento",
            lastUpdate: "Última Actualización",
            license: "Licencia",
            openIssues: "Issues Abiertos",
            scorecard: "OpenSSF Scorecard",
            vulnerabilities: "Vulnerabilidades",
            minGzip: "Bundle (min+gzip)",
            publishedSize: "Tamaño publicado",
            version: "Última Versión",
            jsr: "Puntuación JSR",
            links: "Enlaces"
        },
        badges: {
            mostPopular: "Más Popular",
            mostUsed: "Más Usado",
            mostStarred: "Más Estrellas",
            smallest: "Más Pequeño",
            mostRecent: "Más Reciente",
            mostActive: "Más Activo",
            safest: "Más seguro"
        },
        tooltips: {
            downloads: "Descargas semanales del registro NPM",
            cdnHits: "Hits anuales de jsDelivr CDN",
            dependents: "Paquetes y repositorios que dependen de él (ecosyste.ms)",
            stars: "Estrellas del repositorio GitHub",
            bundleSize: "Tamaño Minificado + Gzipped",
            maintenance: "Según la fecha de la última versión publicada",
            scorecard: "Puntuación de seguridad OpenSSF Scorecard (0-10) del repositorio de GitHub",
            vulnerabilities: "Vulnerabilidades conocidas (OSV) que afectan a la última versión",
            minGzip: "Tamaño del paquete al empaquetarlo, minificado y comprimido con gzip (bundlejs)",
            publishedSize: "Tamaño de los archivos publicados en npm, sin dependencias"
        },

        // Trend Chart
        trendsTitle: "Tendencias Históricas",
        export: "Exportar",
        exportPng: "Exportar como PNG",
        exportSvg: "Exportar como SVG",
        exportCsv: "Exportar como CSV",


        // Footer
        builtWith: "Construido con",
        developedBy: "Desarrollado por",

        // New Additions
        metric: "Métrica",
        perMonth: "/ mes",
        perWeek: "/ sem",
        gzip: "gzip",
        minified: "minificado",
        open: "abiertos",
        closed: "cerrados",
        noPrs: "Sin PRs",
        noIssues: "Sin issues",
        goBack: "Volver a buscar",
        noPackages: "No hay paquetes para comparar.",
        share: {
            button: "Compartir",
            menu: "Opciones para compartir",
            native: "Compartir...",
            copyLink: "Copiar enlace",
            copied: "Copiado",
            copyFailed: "No se pudo copiar. Selecciona y copia el enlace:",
            qr: "Código QR",
            qrTitle: "Código QR",
            qrHint: "Escanéalo con la cámara del teléfono para abrir esta página.",
            qrDownload: "Descargar PNG",
            qrError: "No se pudo generar el código QR.",
            close: "Cerrar",
            on: "Compartir en",
            comparing: "Comparando"
        },
        removePackage: "Eliminar paquete",
        viewReadme: "Ver README",
        viewOnNpm: "Ver en NPM",
        notAvailable: "N/D",
        status: {
            active: "Activo",
            inactive: "Inactivo",
            stable: "Estable",
            recentUpdate: "Actualización Reciente"
        },
        poweredBy: "Experimental",
        readme: "README",
        noReadme: "No hay README disponible para este paquete.",

        // Explore Page
        explore: "Explorar",
        exploreTitle: "Explorar Paquetes NPM",
        exploreSubtitle: "Descubre las mejores librerías para tu próximo proyecto. Navega por categoría o busca paquetes específicos.",
        categories: "Categorías",
        featuredComparisons: "Comparaciones Destacadas",
        allCuratedComparisons: "Todas las Comparaciones Curadas",
        browseByCategoryTitle: "Navegar por Categoría",
        recommendedComparisons: "Comparaciones Recomendadas",
        librariesBySubcategory: "Librerías por Subcategoría",
        viewComparison: "Ver Comparación",
        consolidatedLibraries: "Librerías Consolidadas",
        trendingLibraries: "Librerías Trending",
        subcategories: "Subcategorías",
        browseCategory: "Explorar Categoría",

        // Package Metadata
        tags: "Etiquetas",
        unpackedSize: "Tamaño Descomprimido",
        totalFiles: "Archivos Totales",
        lastPublish: "Última Publicación",
        exploreTag: "Explorar paquetes con esta etiqueta",
        // Static site additions
        searchPlaceholderShort: "Buscar paquetes...",
        refreshData: "Actualizar datos",
        refreshing: "Actualizando...",
        loadError: "No se pudieron cargar los datos de la comparación. Inténtalo de nuevo.",
        packageUnavailable: "No existe o el registry no respondió:",
        noVulnerabilities: "Ninguna conocida",
        vulnerabilitiesCount: "conocidas",
        snapshotFrom: "Datos de referencia del",
        readmeLoading: "Cargando README...",
        githubQuotaNote: "Las estrellas vienen de deps.dev o ecosyste.ms cuando se agota el cupo de GitHub.",
        dependentPackages: "paquetes",
        dependentRepos: "repos",
        archivedRepo: "Repositorio archivado",
        archivedRepoHint: "Los mantenedores dejaron el repositorio en solo lectura: ya no recibe cambios.",
        trendingNow: "En tendencia",
        trendingSubtitle: "Paquetes con mayor crecimiento de descargas en npm (últimas 4 semanas frente a las 4 anteriores). Se actualiza cada semana.",
        trendingDownloadsGrowth: "descargas",
        trendingStarsDelta: "estrellas desde la instantánea anterior",
        trendingWeekly: "descargas semanales",
        trendingCompare: "Comparar",
        compareButton: "Comparar",
        addToComparison: "Agregar a la comparación",
        addShort: "Agregar",
        addPlaceholder: "Agrega un paquete a la comparación...",
        addPlaceholderShort: "Agrega un paquete...",
        addAction: "Agregar",
        alreadyInComparison: "Ya en la comparación",
        maxPackagesReached: "Máximo {n} paquetes",
        notFoundOnNpm: 'No se encontró "{q}" en npm',
        alreadyAddedNotice: '"{q}" ya está en la comparación',
        resultsCount: "{n} resultados",
        resultsOne: "1 resultado",
        searching: "Buscando..."
    }
};

// El HTML del servidor siempre sale en inglés: no conoce localStorage ni navigator.language.
// Hasta que la isla hidrata se devuelve 'en' para que el primer render coincida con el del
// servidor (si no, React lanza el error #418); después se aplica el idioma del usuario.
export const useLanguage = (): Language => {
    const lang = useStore(languageStore);
    const [hydrated, setHydrated] = useState(false);
    useEffect(() => setHydrated(true), []);
    return hydrated ? lang : 'en';
};

export const useTranslation = () => translations[useLanguage()];
