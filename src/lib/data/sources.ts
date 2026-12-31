/**
 * Una función por fuente pública con CORS. Todas devuelven null (o []) si fallan.
 * Verificadas con curl el 2026-12-30.
 */
import { encodeRegistryName, fetchJson, fetchText, parseGitHubRepo, toWeekly } from './http';
import type { DownloadCounts, SearchResult, TrendPoint } from './types';

// --- registry npm (respaldo npmmirror) ---------------------------------------------

export interface RegistryLatest {
    name: string;
    version: string;
    description?: string;
    license?: string | { type?: string };
    keywords?: string[];
    homepage?: string;
    repository?: { url?: string } | string;
    dist?: { unpackedSize?: number; fileCount?: number };
}

/** Metadatos de la última versión (documento pequeño, no el packument completo). */
export async function fetchRegistryLatest(name: string): Promise<RegistryLatest | null> {
    const enc = encodeRegistryName(name);
    return (
        (await fetchJson<RegistryLatest>(`https://registry.npmjs.org/${enc}/latest`)) ??
        (await fetchJson<RegistryLatest>(`https://registry.npmmirror.com/${enc}/latest`))
    );
}

export function repoUrlOf(meta: RegistryLatest): string | null {
    const r = meta.repository;
    return (typeof r === 'string' ? r : r?.url) ?? null;
}

/** README: jsDelivr (liviano) y, si falla, el packument del registry (puede pesar MB). */
export async function fetchReadme(name: string, version: string): Promise<string | null> {
    for (const file of ['README.md', 'readme.md', 'Readme.md']) {
        const text = await fetchText(`https://cdn.jsdelivr.net/npm/${name}@${version}/${file}`);
        if (text) return text;
    }
    const doc = await fetchJson<{ readme?: string }>(`https://registry.npmjs.org/${encodeRegistryName(name)}`, undefined, 15000);
    return doc?.readme || null;
}

/** Búsqueda de paquetes (incluye descargas semanales). */
export async function fetchSearch(query: string): Promise<SearchResult[] | null> {
    const data = await fetchJson<any>(`https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(query)}&size=20`);
    const objects = data?.objects ?? (await fetchJson<any>(`https://registry.npmmirror.com/-/v1/search?text=${encodeURIComponent(query)}&size=20`))?.objects;
    if (!Array.isArray(objects)) return null;
    const results: SearchResult[] = objects.map((o: any) => ({
        name: o.package.name,
        description: o.package.description ?? '',
        version: o.package.version,
        downloads: { weekly: typeof o.downloads?.weekly === 'number' ? o.downloads.weekly : null }
    }));
    // El buscador del registry trae descargas desactualizadas (a veces 0 en paquetes con uso real):
    // se reemplazan por la API de descargas en una sola consulta en bloque (solo paquetes sin scope).
    const plain = results.map((r) => r.name).filter((n) => !n.startsWith('@'));
    if (plain.length > 0) {
        const bulk = await fetchJson<any>(`https://api.npmjs.org/downloads/point/last-week/${plain.join(',')}`);
        for (const r of results) {
            const v = plain.length === 1 ? (bulk?.package === r.name ? bulk.downloads : undefined) : bulk?.[r.name]?.downloads;
            if (typeof v === 'number') r.downloads.weekly = v;
        }
    }
    return results;
}

// --- descargas ------------------------------------------------------------------------

type DailyRange = { day: string; downloads: number }[] | null;
const rangeInFlight = new Map<string, Promise<DailyRange>>();

/** Serie diaria del último año. Una sola llamada por paquete alimenta cifras y tendencia
 *  (api.npmjs.org responde 429 si se lanzan muchas peticiones seguidas). */
function fetchDailyRange(name: string): Promise<DailyRange> {
    let p = rangeInFlight.get(name);
    if (!p) {
        p = fetchJson<{ downloads?: { day: string; downloads: number }[] }>(
            `https://api.npmjs.org/downloads/range/last-year/${name}`
        ).then((d) => d?.downloads ?? null);
        rangeInFlight.set(name, p);
        setTimeout(() => rangeInFlight.delete(name), 5000);
    }
    return p;
}

export async function fetchDownloads(name: string): Promise<DownloadCounts | null> {
    const days = await fetchDailyRange(name);
    if (!days || days.length === 0) return null;
    const sum = (n: number) => days.slice(-n).reduce((a, d) => a + d.downloads, 0);
    return { weekly: sum(7), monthly: sum(30), yearly: sum(days.length) };
}

export async function fetchDownloadTrend(name: string): Promise<TrendPoint[] | null> {
    const days = await fetchDailyRange(name);
    if (!days) return null;
    return toWeekly(days.map((d) => ({ date: d.day, count: d.downloads })));
}

// --- jsDelivr --------------------------------------------------------------------------

type JsDelivrYear = { total?: number; dates?: Record<string, { total?: number }> } | null;
const jsdelivrInFlight = new Map<string, Promise<JsDelivrYear>>();

/** Estadísticas anuales de jsDelivr; comparte una sola llamada entre hits y tendencia. */
function fetchJsDelivrYear(name: string): Promise<JsDelivrYear> {
    let p = jsdelivrInFlight.get(name);
    if (!p) {
        p = fetchJson<NonNullable<JsDelivrYear>>(
            `https://data.jsdelivr.com/v1/package/npm/${name}/stats/date/year`
        );
        jsdelivrInFlight.set(name, p);
        setTimeout(() => jsdelivrInFlight.delete(name), 5000);
    }
    return p;
}

export async function fetchJsDelivrHits(name: string): Promise<number | null> {
    const d = await fetchJsDelivrYear(name);
    return typeof d?.total === 'number' ? d.total : null;
}

export async function fetchCdnTrend(name: string): Promise<TrendPoint[] | null> {
    const d = await fetchJsDelivrYear(name);
    if (!d?.dates) return null;
    const daily = Object.entries(d.dates)
        .map(([date, s]) => ({ date, count: s.total ?? 0 }))
        .sort((a, b) => a.date.localeCompare(b.date));
    return toWeekly(daily);
}

// --- tamaño (bundlejs) ------------------------------------------------------------------

/** Tamaño min y min+gzip. bundlejs compila el paquete: puede tardar y agotar el timeout. */
export async function fetchBundleSize(name: string, version: string): Promise<{ min: number; gzip: number } | null> {
    const d = await fetchJson<{ size?: { rawCompressedSize?: number; rawUncompressedSize?: number } }>(
        `https://deno.bundlejs.com/?q=${name}@${version}`
    );
    const gzip = d?.size?.rawCompressedSize;
    const min = d?.size?.rawUncompressedSize;
    if (typeof gzip !== 'number' || typeof min !== 'number') return null;
    return { min, gzip };
}

// --- repositorio: GitHub con respaldo deps.dev ------------------------------------------

export interface RepoStats {
    stars: number | null;
    forks: number | null;
    openIssues: number | null;
    license: string | null;
    /** true/false si la fuente lo informa; null si no (deps.dev no lo da). */
    archived: boolean | null;
    source: 'github' | 'deps.dev' | 'ecosyste.ms';
}

export async function fetchGitHubRepo(owner: string, repo: string): Promise<RepoStats | null> {
    const d = await fetchJson<any>(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: { Accept: 'application/vnd.github+json' }
    });
    if (!d || typeof d.stargazers_count !== 'number') return null;
    return {
        stars: d.stargazers_count,
        forks: d.forks_count ?? null,
        openIssues: d.open_issues_count ?? null,
        license: d.license?.spdx_id && d.license.spdx_id !== 'NOASSERTION' ? d.license.spdx_id : null,
        archived: typeof d.archived === 'boolean' ? d.archived : null,
        source: 'github'
    };
}

export async function fetchDepsDevProject(owner: string, repo: string): Promise<RepoStats | null> {
    const d = await fetchJson<any>(`https://api.deps.dev/v3/projects/github.com%2F${owner}%2F${repo}`);
    if (!d || typeof d.starsCount !== 'number') return null;
    return {
        stars: d.starsCount,
        forks: d.forksCount ?? null,
        openIssues: d.openIssuesCount ?? null,
        license: d.license ?? null,
        archived: null,
        source: 'deps.dev'
    };
}

/** Tercer respaldo: repos.ecosyste.ms (CORS `*`, sin el límite de 60/h de GitHub). */
export async function fetchEcosystemsRepo(owner: string, repo: string): Promise<RepoStats | null> {
    const d = await fetchJson<any>(`https://repos.ecosyste.ms/api/v1/hosts/GitHub/repositories/${owner}/${repo}`);
    if (!d || typeof d.stargazers_count !== 'number') return null;
    return {
        stars: d.stargazers_count,
        forks: d.forks_count ?? null,
        openIssues: d.open_issues_count ?? null,
        license: typeof d.license === 'string' && d.license ? d.license.toUpperCase() : null,
        archived: typeof d.archived === 'boolean' ? d.archived : null,
        source: 'ecosyste.ms'
    };
}

/** GitHub -> deps.dev -> ecosyste.ms. Si la fuente que respondió no informa `archived` (deps.dev),
 *  se consulta ecosyste.ms solo para ese dato. */
export async function fetchRepoStats(repoUrl: string | null): Promise<RepoStats | null> {
    const gh = parseGitHubRepo(repoUrl);
    if (!gh) return null;
    const first = (await fetchGitHubRepo(gh.owner, gh.repo)) ?? (await fetchDepsDevProject(gh.owner, gh.repo));
    if (first && first.archived !== null) return first;
    const eco = await fetchEcosystemsRepo(gh.owner, gh.repo);
    if (!first) return eco;
    return { ...first, archived: eco?.archived ?? null };
}

// --- ecosyste.ms packages: «Usado por» -------------------------------------------------------

/** Paquetes y repositorios que dependen de este. La respuesta pesa ~100 kB (lista de mantenedores).
 *  El servidor bloquea el User-Agent por defecto de curl/Node, no el de un navegador. */
export async function fetchDependents(name: string): Promise<{ packages: number; repos: number } | null> {
    const d = await fetchJson<{ dependent_packages_count?: number; dependent_repos_count?: number }>(
        `https://packages.ecosyste.ms/api/v1/registries/npmjs.org/packages/${encodeRegistryName(name)}`
    );
    if (typeof d?.dependent_packages_count !== 'number' || typeof d?.dependent_repos_count !== 'number') return null;
    return { packages: d.dependent_packages_count, repos: d.dependent_repos_count };
}

/** Fecha de publicación de una versión (deps.dev; el packument completo pesa MB). */
export async function fetchPublishedAt(name: string, version: string): Promise<string | null> {
    const d = await fetchJson<{ publishedAt?: string }>(
        `https://api.deps.dev/v3/systems/npm/packages/${encodeURIComponent(name)}/versions/${encodeURIComponent(version)}`
    );
    return d?.publishedAt ?? null;
}

// --- seguridad -------------------------------------------------------------------------------

export async function fetchScorecard(repoUrl: string | null): Promise<number | null> {
    const gh = parseGitHubRepo(repoUrl);
    if (!gh) return null;
    const d = await fetchJson<{ score?: number }>(`https://api.securityscorecards.dev/projects/github.com/${gh.owner}/${gh.repo}`);
    return typeof d?.score === 'number' && d.score >= 0 ? d.score : null;
}

/** Cantidad de vulnerabilidades OSV de una versión. Sin hallazgos OSV responde `{}` (0). */
export async function fetchVulnerabilities(name: string, version: string): Promise<number | null> {
    const d = await fetchJson<{ vulns?: unknown[] }>('https://api.osv.dev/v1/query', {
        method: 'POST',
        body: JSON.stringify({ package: { name, ecosystem: 'npm' }, version })
    });
    if (d === null) return null;
    return Array.isArray(d.vulns) ? d.vulns.length : 0;
}

// --- JSR ----------------------------------------------------------------------------------------

export async function fetchJsr(name: string, repoUrl: string | null) {
    const d = await fetchJson<{ items?: any[] }>(`https://api.jsr.io/packages?query=${encodeURIComponent(name)}`);
    const gh = parseGitHubRepo(repoUrl);
    const npmRepo = gh ? `${gh.owner}/${gh.repo}`.toLowerCase() : null;
    for (const item of d?.items ?? []) {
        const jsrRepo = item.githubRepository ? `${item.githubRepository.owner}/${item.githubRepository.name}`.toLowerCase() : null;
        const sameRepo = !!npmRepo && jsrRepo === npmRepo;
        const officialScope = item.name === name && item.scope === name;
        if (sameRepo || officialScope) {
            return { scope: String(item.scope), name: String(item.name), score: typeof item.score === 'number' ? item.score : null };
        }
    }
    return null;
}
