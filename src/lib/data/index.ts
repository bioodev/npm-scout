/**
 * Capa de datos del navegador. Funciones de alto nivel: ninguna lanza; cada fuente que
 * falla deja su campo en null.
 */
import fuzzysort from 'fuzzysort';
import { cacheDelete, cacheGet, cacheSet, PARTIAL_TTL_MS } from './cache';
import { snapshot } from '../snapshot';
import {
    fetchBundleSize,
    fetchDependents,
    fetchCdnTrend,
    fetchDownloadTrend,
    fetchDownloads,
    fetchJsDelivrHits,
    fetchJsr,
    fetchPublishedAt,
    fetchReadme,
    fetchRegistryLatest,
    fetchRepoStats,
    fetchScorecard,
    fetchSearch,
    fetchVulnerabilities,
    repoUrlOf
} from './sources';
import type { PackageData, PackageTrends, SearchResult } from './types';

export * from './types';
export { fetchReadme };

const settle = <T>(p: Promise<T>): Promise<T | null> => p.catch(() => null);

/** Busca paquetes en el registry y reordena con fuzzysort (nombre pesa más que descripción). */
export async function searchPackages(query: string): Promise<SearchResult[]> {
    const q = query.trim();
    if (q.length < 2) return [];
    const key = `search:${q.toLowerCase()}`;
    const cached = cacheGet<SearchResult[]>(key, 60 * 60 * 1000);
    if (cached) return cached;

    const raw = await settle(fetchSearch(q));
    if (!raw) return [];
    const ranked = fuzzysort.go(q, raw, {
        keys: ['name', 'description'],
        threshold: -10000,
        limit: 10,
        scoreFn: (r) => {
            const name = r[0]?.score ?? -10000;
            const desc = r[1]?.score ?? -10000;
            const pos = (20 - raw.indexOf(r.obj)) * 50; // respeta el orden del registry
            return Math.max(name * 3, desc) + pos;
        }
    }).map((r) => r.obj);
    const results = ranked.length ? ranked : raw.slice(0, 10);
    cacheSet(key, results);
    return results;
}

/** Datos completos de un paquete, o null si no existe / el registry no responde. */
export async function getPackageData(name: string, opts: { force?: boolean } = {}): Promise<PackageData | null> {
    const key = `pkg:${name}`;
    if (opts.force) cacheDelete(key);
    else {
        const cached = cacheGet<PackageData>(key);
        if (cached) return cached;
    }

    const meta = await settle(fetchRegistryLatest(name));
    if (!meta) return null;

    const repoUrl = repoUrlOf(meta);
    const [downloads, publishedAt, bundle, hits, repo, scorecard, vulns, jsr, dependents] = await Promise.all([
        settle(fetchDownloads(name)),
        settle(fetchPublishedAt(name, meta.version)),
        settle(fetchBundleSize(name, meta.version)),
        settle(fetchJsDelivrHits(name)),
        settle(fetchRepoStats(repoUrl)),
        settle(fetchScorecard(repoUrl)),
        settle(fetchVulnerabilities(name, meta.version)),
        settle(fetchJsr(name, repoUrl)),
        settle(fetchDependents(name))
    ]);

    const licenseMeta = typeof meta.license === 'string' ? meta.license : meta.license?.type ?? null;
    const data: PackageData = {
        name: meta.name,
        version: meta.version,
        description: meta.description ?? '',
        license: licenseMeta ?? repo?.license ?? null,
        keywords: meta.keywords ?? [],
        homepage: meta.homepage ?? null,
        repositoryUrl: repoUrl ? repoUrl.replace(/^git\+/, '').replace(/\.git$/, '') : null,
        npmUrl: `https://www.npmjs.com/package/${meta.name}`,
        lastUpdate: publishedAt,
        downloads,
        stars: repo?.stars ?? null,
        forks: repo?.forks ?? null,
        openIssues: repo?.openIssues ?? null,
        repoSource: repo?.source ?? null,
        archived: repo?.archived ?? null,
        scorecard,
        vulnerabilities: vulns,
        bundle,
        unpackedSize: meta.dist?.unpackedSize ?? null,
        fileCount: meta.dist?.fileCount ?? null,
        jsDelivrHits: hits,
        dependents,
        jsr,
        fetchedAt: Date.now()
    };
    // Si una fuente en vivo falló, se completa con la instantánea semanal (si el paquete está en ella)
    // y la entrada se guarda poco tiempo para reintentar pronto.
    const snap = snapshot.packages[name] as PackageData | undefined;
    if (snap) {
        for (const k of ['downloads', 'stars', 'forks', 'openIssues', 'scorecard', 'vulnerabilities', 'bundle', 'jsDelivrHits', 'lastUpdate', 'dependents', 'archived'] as const) {
            if (data[k] == null && snap[k] != null) (data as any)[k] = snap[k];
        }
    }
    const complete = data.downloads != null && data.stars != null && data.bundle != null;
    cacheSet(key, data, complete ? undefined : PARTIAL_TTL_MS);
    return data;
}

/** Tendencias anuales (descargas npm y hits jsDelivr) por paquete. */
export async function getTrends(names: string[]): Promise<PackageTrends[]> {
    return Promise.all(
        names.map(async (name) => {
            const key = `trend:${name}`;
            const cached = cacheGet<PackageTrends>(key);
            if (cached) return cached;
            const [downloads, cdn] = await Promise.all([settle(fetchDownloadTrend(name)), settle(fetchCdnTrend(name))]);
            const trends: PackageTrends = { name, downloads: downloads ?? [], cdn: cdn ?? [] };
            if (downloads?.length || cdn?.length) cacheSet(key, trends, downloads?.length && cdn?.length ? undefined : PARTIAL_TTL_MS);
            return trends;
        })
    );
}
