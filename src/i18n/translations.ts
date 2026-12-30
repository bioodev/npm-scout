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
        relatedPackages: "Related Packages",
        alternatives: "Alternatives",

        // Search
        searchPlaceholder: "Search packages (e.g. react, vue, svelte)...",
        searchButton: "Search",
        popular: "Popular:",
        comparing: "Comparing",
        downloadsPerWeek: "downloads/week",
        perYear: "/ year",

        // Home
        home: "Home",
        heroTitle: "Find the perfect",
        heroTitleHighlight: "package",
        heroSubtitle: "Compare download trends, bundle size, maintenance scores and GitHub activity before choosing your next dependency.",

        // Comparison Table
        metrics: {
            downloads: "Downloads",
            cdnHits: "CDN Hits",
            stars: "Stars",
            bundleSize: "Bundle Size",
            maintenance: "Maintenance",
            lastUpdate: "Last Update",
            license: "License",
            openIssues: "Open Issues",
            security: "Security",
            commits: "Commits (30d)",
            pr: "Pull Requests",
            issues: "Issues",
            contributors: "Contributors",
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
            mostActive: "Most Active"
        },
        tooltips: {
            downloads: "Weekly downloads from NPM registry",
            cdnHits: "Monthly hits from jsDelivr CDN",
            stars: "GitHub repository stars",
            bundleSize: "Minified + Gzipped size",
            maintenance: "Maintenance score from npms.io",
            security: "Security score from Socket.dev"
        },

        // Trend Chart
        trendsTitle: "Historical Trends",
        export: "Export",
        exportPng: "Export as PNG",
        exportSvg: "Export as SVG",
        exportCsv: "Export as CSV",

        // AI Analysis
        aiTitle: "AI Analysis",
        aiSummary: "Summary",
        aiSecurity: "Security",
        aiAlternatives: "Alternatives",
        analyzeButton: "Analyze with AI",
        analyzing: "Analyzing packages...",
        selectPrompt: "Select an analysis type and click analyze",
        confidence: "Confidence",
        sources: "Sources",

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
        featuredComparisons: "⭐ Featured Comparisons",
        allCuratedComparisons: "🎯 All Curated Comparisons",
        browseByCategoryTitle: "📚 Browse by Category",
        recommendedComparisons: "🎯 Recommended Comparisons",
        librariesBySubcategory: "📦 Libraries by Subcategory",
        viewComparison: "View Comparison",
        consolidatedLibraries: "⭐ Consolidated Libraries",
        trendingLibraries: "🔥 Trending Libraries",
        subcategories: "Subcategories",
        browseCategory: "Browse Category",

        // Package Metadata
        tags: "Tags",
        unpackedSize: "Unpacked Size",
        totalFiles: "Total Files",
        lastPublish: "Last Publish",
        publishSize: "Publish Size",
        installSize: "Install Size",
        retryGitHubData: "Retry GitHub Data",
        gitHubDataFailed: "GitHub data failed to load",
        retrying: "Retrying...",
        exploreTag: "Explore packages with this tag"
    },
    es: {
        // General
        appName: "npm Scout",
        loading: "Cargando...",
        error: "Error",
        and: "y",
        description: "Descripción",
        relatedPackages: "Paquetes Relacionados",
        alternatives: "Alternativas",

        // Search
        searchPlaceholder: "Buscar paquetes (ej. react, vue, svelte)...",
        searchButton: "Buscar",
        popular: "Popular:",
        comparing: "Comparando",
        downloadsPerWeek: "descargas/sem",
        perYear: "/ año",

        // Home
        home: "Inicio",
        heroTitle: "Encuentra el paquete",
        heroTitleHighlight: "perfecto",
        heroSubtitle: "Compara tendencias de descarga, tamaño del bundle, puntuaciones de mantenimiento y actividad en GitHub antes de elegir tu próxima dependencia.",

        // Comparison Table
        metrics: {
            downloads: "Descargas",
            cdnHits: "Hits CDN",
            stars: "Estrellas",
            bundleSize: "Tamaño Bundle",
            maintenance: "Mantenimiento",
            lastUpdate: "Última Actualización",
            license: "Licencia",
            openIssues: "Issues Abiertos",
            security: "Seguridad",
            commits: "Commits (30d)",
            pr: "Pull Requests",
            issues: "Issues",
            contributors: "Contribuidores",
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
            mostActive: "Más Activo"
        },
        tooltips: {
            downloads: "Descargas semanales del registro NPM",
            cdnHits: "Hits mensuales de jsDelivr CDN",
            stars: "Estrellas del repositorio GitHub",
            bundleSize: "Tamaño Minificado + Gzipped",
            maintenance: "Puntuación de mantenimiento de npms.io",
            security: "Puntuación de seguridad de Socket.dev"
        },

        // Trend Chart
        trendsTitle: "Tendencias Históricas",
        export: "Exportar",
        exportPng: "Exportar como PNG",
        exportSvg: "Exportar como SVG",
        exportCsv: "Exportar como CSV",

        // AI Analysis
        aiTitle: "Análisis IA",
        aiSummary: "Resumen",
        aiSecurity: "Seguridad",
        aiAlternatives: "Alternativas",
        analyzeButton: "Analizar con IA",
        analyzing: "Analizando paquetes...",
        selectPrompt: "Selecciona un tipo de análisis y haz clic en analizar",
        confidence: "Confianza",
        sources: "Fuentes",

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
        featuredComparisons: "⭐ Comparaciones Destacadas",
        allCuratedComparisons: "🎯 Todas las Comparaciones Curadas",
        browseByCategoryTitle: "📚 Navegar por Categoría",
        recommendedComparisons: "🎯 Comparaciones Recomendadas",
        librariesBySubcategory: "📦 Librerías por Subcategoría",
        viewComparison: "Ver Comparación",
        consolidatedLibraries: "⭐ Librerías Consolidadas",
        trendingLibraries: "🔥 Librerías Trending",
        subcategories: "Subcategorías",
        browseCategory: "Explorar Categoría",

        // Package Metadata
        tags: "Etiquetas",
        unpackedSize: "Tamaño Descomprimido",
        totalFiles: "Archivos Totales",
        lastPublish: "Última Publicación",
        publishSize: "Tamaño de Publicación",
        installSize: "Tamaño de Instalación",
        retryGitHubData: "Reintentar Datos de GitHub",
        gitHubDataFailed: "Falló la carga de datos de GitHub",
        retrying: "Reintentando...",
        exploreTag: "Explorar paquetes con esta etiqueta"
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
