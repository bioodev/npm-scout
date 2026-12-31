/** Tipos de la capa de datos del navegador. Cada campo puede ser null si su fuente falló. */

export interface DownloadCounts {
    weekly: number;
    monthly: number;
    yearly: number;
}

export interface TrendPoint {
    date: string;
    count: number;
}

export interface PackageData {
    name: string;
    version: string;
    description: string;
    license: string | null;
    keywords: string[];
    homepage: string | null;
    repositoryUrl: string | null;
    npmUrl: string;
    /** Fecha ISO de publicación de la última versión. */
    lastUpdate: string | null;
    downloads: DownloadCounts | null;
    stars: number | null;
    forks: number | null;
    openIssues: number | null;
    /** Origen de estrellas/issues: GitHub (cupo del visitante) o deps.dev (respaldo). */
    repoSource: 'github' | 'deps.dev' | 'ecosyste.ms' | null;
    /** El repositorio está archivado (solo lectura): GitHub o ecosyste.ms. */
    archived: boolean | null;
    /** OpenSSF Scorecard, 0-10. */
    scorecard: number | null;
    /** Vulnerabilidades OSV de la última versión. */
    vulnerabilities: number | null;
    /** Tamaño min y min+gzip (bundlejs), en bytes. */
    bundle: { min: number; gzip: number } | null;
    /** Tamaño publicado (registry), en bytes. */
    unpackedSize: number | null;
    fileCount: number | null;
    jsDelivrHits: number | null;
    /** Cuántos paquetes y repositorios dependen de este (ecosyste.ms). */
    dependents: { packages: number; repos: number } | null;
    jsr: { scope: string; name: string; score: number | null } | null;
    /** Marca de tiempo (ms) de cuando se obtuvo el dato. */
    fetchedAt: number;
}

export interface PackageTrends {
    name: string;
    downloads: TrendPoint[];
    cdn: TrendPoint[];
}

export interface SearchResult {
    name: string;
    description: string;
    version: string;
    downloads: { weekly: number | null };
}

export interface TrendingItem {
    name: string;
    description: string;
    version: string;
    weeklyDownloads: number;
    /** Crecimiento relativo de descargas (28 días vs. 28 anteriores), 0.25 = +25 %. */
    growth: number;
    stars: number | null;
    /** Cambio de estrellas contra la instantánea anterior; null si no hay base. */
    starsDelta: number | null;
}

export interface Snapshot {
    generatedAt: string | null;
    /** Fecha de la instantánea contra la que se calculó starsDelta. */
    previousGeneratedAt?: string | null;
    packages: Record<string, PackageData>;
    /** Estrellas de todos los paquetes vistos (base de la próxima instantánea). */
    starsIndex?: Record<string, number>;
    trending?: {
        overall: TrendingItem[];
        byCategory: Record<string, TrendingItem[]>;
        bySubcategory: Record<string, TrendingItem[]>;
    };
}
