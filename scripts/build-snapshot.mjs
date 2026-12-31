#!/usr/bin/env node
/**
 * Instantánea semanal de npm-scout (Node 22, fetch nativo, sin GitHub).
 *
 * - Recorre los paquetes de src/data/categories.json y curated-comparisons.json y guarda sus
 *   datos (registry, descargas, tamaño, estrellas por deps.dev, Scorecard, OSV, jsDelivr, JSR).
 * - Calcula "en tendencia" por subcategoría: candidatos por palabra clave (registry) + curados,
 *   crecimiento de descargas de 28 días contra los 28 anteriores y delta de estrellas contra la
 *   instantánea publicada anteriormente (SNAPSHOT_PREVIOUS_URL).
 * - Escribe src/data/snapshot.json y public/snapshot.json. Si algo falla escribe una instantánea
 *   vacía y sale con 0: nunca rompe el build.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_FILES = [resolve(ROOT, 'src/data/snapshot.json'), resolve(ROOT, 'public/snapshot.json')];
const PREVIOUS_URL = process.env.SNAPSHOT_PREVIOUS_URL || 'https://npm-scout.netlify.app/snapshot.json';

const CONCURRENCY = 4;
const ECOSYSTEMS_CONCURRENCY = 2; // ecosyste.ms limita por IP (5000/h anónimo) y bloquea el User-Agent por defecto
const ECOSYSTEMS_UA = 'npm-scout-snapshot/0.1 (+https://npm-scout.netlify.app)';
const TIMEOUT_MS = 6000;
const DEADLINE_MS = (Number(process.env.SNAPSHOT_DEADLINE_S) || 540) * 1000; // tras esto se deja de pedir datos y se escribe lo reunido
const MAX_CANDIDATES = 150;
const PER_SUBCATEGORY_CANDIDATES = 8;
const MIN_WEEKLY = 2000; // ruido: menos descargas semanales se descartan
const MIN_PREV_WEEKLY = 500; // evita porcentajes absurdos sobre bases minúsculas
const TOP_SUBCATEGORY = 8;
const TOP_CATEGORY = 12;
const TOP_OVERALL = 12;

const started = Date.now();
const expired = () => Date.now() - started > DEADLINE_MS;
const log = (...a) => console.log('[snapshot]', ...a);

/** Descargas por periodo de los paquetes curados, llenadas en bloque antes del detalle. */
const DOWNLOADS = { 'last-week': new Map(), 'last-month': new Map(), 'last-year': new Map() };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, init, timeout = TIMEOUT_MS, attempt = 0) {
    if (expired()) return null;
    try {
        const res = await fetch(url, { ...init, signal: AbortSignal.timeout(timeout) });
        if (res.status === 429 && attempt < 4) {
            await sleep(2000 * 2 ** attempt); // api.npmjs.org limita ráfagas
            return getJson(url, init, timeout, attempt + 1);
        }
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

async function pool(items, fn, n = CONCURRENCY) {
    const out = new Array(items.length);
    let i = 0;
    await Promise.all(
        Array.from({ length: Math.min(n, items.length) }, async () => {
            while (i < items.length) {
                const idx = i++;
                try {
                    out[idx] = await fn(items[idx], idx);
                } catch {
                    out[idx] = null;
                }
            }
        })
    );
    return out;
}

const enc = (name) => name.replace('/', '%2F');
const parseRepo = (url) => {
    const m = String(url || '').match(/github\.com[/:]([^/\s]+)\/([^/#\s?]+)/i);
    return m ? { owner: m[1], repo: m[2].replace(/\.git$/, '') } : null;
};
const repoUrlOf = (m) => (typeof m.repository === 'string' ? m.repository : m.repository?.url) ?? null;
const iso = (d) => d.toISOString().slice(0, 10);

// ---------------------------------------------------------------------------------------------

async function registryLatest(name) {
    return (
        (await getJson(`https://registry.npmjs.org/${enc(name)}/latest`)) ??
        (await getJson(`https://registry.npmmirror.com/${enc(name)}/latest`))
    );
}

async function depsDevProject(repoUrl) {
    const gh = parseRepo(repoUrl);
    if (!gh) return null;
    const d = await getJson(`https://api.deps.dev/v3/projects/github.com%2F${gh.owner}%2F${gh.repo}`);
    if (!d || typeof d.starsCount !== 'number') return null;
    return { stars: d.starsCount, forks: d.forksCount ?? null, openIssues: d.openIssuesCount ?? null, license: d.license ?? null };
}

/** «Usado por» (ecosyste.ms packages). El 429 se reintenta con backoff exponencial (getJson). */
async function dependentsOf(name) {
    const d = await getJson(`https://packages.ecosyste.ms/api/v1/registries/npmjs.org/packages/${enc(name)}`, {
        headers: { 'User-Agent': ECOSYSTEMS_UA, Accept: 'application/json' }
    });
    return typeof d?.dependent_packages_count === 'number' && typeof d?.dependent_repos_count === 'number'
        ? { packages: d.dependent_packages_count, repos: d.dependent_repos_count }
        : null;
}

async function collectPackage(name, light = false) {
    const meta = await registryLatest(name);
    if (!meta) return null;
    const repoUrl = repoUrlOf(meta);
    const repo = await depsDevProject(repoUrl);
    const base = {
        name: meta.name,
        version: meta.version,
        description: meta.description ?? '',
        repo,
        meta
    };
    if (light) return base;

    const clean = repoUrl ? repoUrl.replace(/^git\+/, '').replace(/\.git$/, '') : null;
    const gh = parseRepo(repoUrl);
    const get = (u, i, t) => getJson(u, i, t);
    // Las descargas vienen de consultas en bloque hechas antes (DOWNLOADS): evita el 429 de
    // api.npmjs.org. El tamaño min+gzip (bundlejs) no se pide aquí: compila cada paquete en el
    // momento y alargaba el build a ~12 min; el navegador lo consulta al abrir la comparación.
    const [published, jsd, scorecard, osv, jsr] = await Promise.all([
        get(`https://api.deps.dev/v3/systems/npm/packages/${encodeURIComponent(name)}/versions/${encodeURIComponent(meta.version)}`),
        get(`https://data.jsdelivr.com/v1/package/npm/${name}/stats/date/year`),
        gh ? get(`https://api.securityscorecards.dev/projects/github.com/${gh.owner}/${gh.repo}`) : null,
        get('https://api.osv.dev/v1/query', {
            method: 'POST',
            body: JSON.stringify({ package: { name, ecosystem: 'npm' }, version: meta.version })
        }),
        get(`https://api.jsr.io/packages?query=${encodeURIComponent(name)}`)
    ]);

    const [w, m, y] = ['last-week', 'last-month', 'last-year'].map((p) => DOWNLOADS[p].get(name) ?? null);
    const gbundle = null;
    const ghLower = gh ? `${gh.owner}/${gh.repo}`.toLowerCase() : null;
    const jsrItem = (jsr?.items ?? []).find((it) => {
        const r = it.githubRepository ? `${it.githubRepository.owner}/${it.githubRepository.name}`.toLowerCase() : null;
        return (ghLower && r === ghLower) || (it.name === name && it.scope === name);
    });
    const license = typeof meta.license === 'string' ? meta.license : meta.license?.type ?? null;

    return {
        ...base,
        data: {
            name: meta.name,
            version: meta.version,
            description: meta.description ?? '',
            license: license ?? repo?.license ?? null,
            keywords: meta.keywords ?? [],
            homepage: meta.homepage ?? null,
            repositoryUrl: clean,
            npmUrl: `https://www.npmjs.com/package/${meta.name}`,
            lastUpdate: published?.publishedAt ?? null,
            downloads: w === null && m === null && y === null ? null : { weekly: w ?? 0, monthly: m ?? 0, yearly: y ?? 0 },
            stars: repo?.stars ?? null,
            forks: repo?.forks ?? null,
            openIssues: repo?.openIssues ?? null,
            repoSource: repo ? 'deps.dev' : null,
            scorecard: typeof scorecard?.score === 'number' && scorecard.score >= 0 ? scorecard.score : null,
            vulnerabilities: osv === null ? null : Array.isArray(osv.vulns) ? osv.vulns.length : 0,
            bundle: gbundle,
            unpackedSize: meta.dist?.unpackedSize ?? null,
            fileCount: meta.dist?.fileCount ?? null,
            dependents: null, // se completa después con concurrencia baja (dependentsOf)
            archived: null,
            jsDelivrHits: typeof jsd?.total === 'number' ? jsd.total : null,
            jsr: jsrItem ? { scope: String(jsrItem.scope), name: String(jsrItem.name), score: jsrItem.score ?? null } : null,
            fetchedAt: Date.now()
        }
    };
}

// --- crecimiento de descargas -----------------------------------------------------------------

/** Total de descargas de un rango para muchos paquetes: bulk para no-scoped, uno a uno para scoped. */
async function downloadsRange(names, from, to) {
    return downloadsPeriod(names, `${from}:${to}`);
}

/** Igual que downloadsRange pero con un periodo de la API (`last-week`, `last-month`, `last-year` o `desde:hasta`). */
async function downloadsPeriod(names, period) {
    const result = new Map();
    const plain = names.filter((n) => !n.startsWith('@'));
    const scoped = names.filter((n) => n.startsWith('@'));
    const chunks = [];
    for (let i = 0; i < plain.length; i += 100) chunks.push(plain.slice(i, i + 100));

    await pool(chunks, async (chunk) => {
        const d = await getJson(`https://api.npmjs.org/downloads/point/${period}/${chunk.join(',')}`);
        if (!d) return;
        if (chunk.length === 1) {
            if (typeof d.downloads === 'number') result.set(chunk[0], d.downloads);
        } else {
            for (const n of chunk) if (typeof d[n]?.downloads === 'number') result.set(n, d[n].downloads);
        }
    });
    await pool(scoped, async (n) => {
        const d = await getJson(`https://api.npmjs.org/downloads/point/${period}/${n}`);
        if (typeof d?.downloads === 'number') result.set(n, d.downloads);
    });
    return result;
}

// ----------------------------------------------------------------------------------------------

async function loadPrevious() {
    const d = await getJson(PREVIOUS_URL, undefined, 10000);
    if (d && d.generatedAt) {
        log('instantánea anterior:', d.generatedAt);
        return d;
    }
    log('sin instantánea anterior (404 o inaccesible): no habrá delta de estrellas');
    return null;
}

async function main() {
    const categories = JSON.parse(await readFile(resolve(ROOT, 'src/data/categories.json'), 'utf8')).categories;
    const curated = JSON.parse(await readFile(resolve(ROOT, 'src/data/curated-comparisons.json'), 'utf8')).comparisons;

    const subs = []; // { catId, key, curated:Set, keywords }
    const curatedAll = new Set();
    for (const c of categories) {
        for (const s of c.subcategories) {
            const own = new Set([...(s.consolidated ?? []), ...(s.trending ?? [])]);
            own.forEach((n) => curatedAll.add(n));
            subs.push({ catId: c.id, key: `${c.id}/${s.id}`, curated: own, keywords: s.trendingKeywords ?? [] });
        }
    }
    curated.forEach((c) => c.packages.forEach((p) => curatedAll.add(p)));
    log(`${curatedAll.size} paquetes curados, ${subs.length} subcategorías`);

    const previous = await loadPrevious();

    // 1. Candidatos por palabra clave
    const candidatesBySub = new Map();
    const allCandidates = new Set();
    for (const s of subs) {
        const found = new Map();
        for (const kw of s.keywords) {
            const d = await getJson(`https://registry.npmjs.org/-/v1/search?text=keywords:${encodeURIComponent(kw)}&size=25`);
            for (const o of d?.objects ?? []) {
                const n = o.package?.name;
                if (!n || n.startsWith('@types/') || (o.downloads?.weekly ?? 0) < MIN_WEEKLY) continue;
                // Descarta paquetes abandonados (sin publicar en más de un año).
                if (o.package?.date && Date.now() - Date.parse(o.package.date) > 365 * 86400e3) continue;
                if (!found.has(n)) found.set(n, o.downloads.weekly);
            }
        }
        const names = [...found.entries()].sort((a, b) => b[1] - a[1]).slice(0, PER_SUBCATEGORY_CANDIDATES).map(([n]) => n);
        const picked = [];
        for (const n of names) {
            if (!allCandidates.has(n) && allCandidates.size >= MAX_CANDIDATES) continue;
            allCandidates.add(n);
            picked.push(n);
        }
        candidatesBySub.set(s.key, picked);
    }
    log(`${allCandidates.size} candidatos por palabra clave`);

    // 2. Crecimiento de descargas (28 días vs. 28 anteriores; el endpoint se retrasa ~2 días)
    const universe = [...new Set([...curatedAll, ...allCandidates])];
    const end = new Date(Date.now() - 3 * 86400e3);
    const recentFrom = new Date(end.getTime() - 27 * 86400e3);
    const prevTo = new Date(recentFrom.getTime() - 86400e3);
    const prevFrom = new Date(prevTo.getTime() - 27 * 86400e3);
    const [recent, prev] = [
        await downloadsRange(universe, iso(recentFrom), iso(end)),
        await downloadsRange(universe, iso(prevFrom), iso(prevTo))
    ];
    const growth = new Map();
    for (const n of universe) {
        const r = recent.get(n);
        const p = prev.get(n);
        if (r === undefined || p === undefined) continue;
        const weekly = r / 4;
        if (weekly < MIN_WEEKLY || p / 4 < MIN_PREV_WEEKLY) continue;
        growth.set(n, { weekly: Math.round(weekly), growth: (r - p) / p });
    }
    log(`${growth.size} paquetes con crecimiento calculable`);

    // 3. Ranking por subcategoría
    const bySub = {};
    const finalists = new Set();
    for (const s of subs) {
        const pool_ = [...new Set([...s.curated, ...(candidatesBySub.get(s.key) ?? [])])]
            .filter((n) => growth.has(n))
            .sort((a, b) => growth.get(b).growth - growth.get(a).growth)
            .slice(0, TOP_SUBCATEGORY);
        bySub[s.key] = pool_;
        pool_.forEach((n) => finalists.add(n));
    }

    // 4. Detalle: completo para curados, ligero (registry + deps.dev) para el resto de finalistas
    const full = new Map();
    const light = new Map();
    const curatedList = [...curatedAll];
    for (const p of Object.keys(DOWNLOADS)) DOWNLOADS[p] = await downloadsPeriod(curatedList, p);
    log(`descargas en bloque: ${DOWNLOADS['last-year'].size}/${curatedList.length}`);
    let done = 0;
    await pool(curatedList, async (n) => {
        const r = await collectPackage(n, false);
        if (r) full.set(n, r);
        if (++done % 20 === 0) log(`curados ${done}/${curatedList.length}`);
    });
    // «Usado por»: aparte y con concurrencia baja para respetar el límite de ecosyste.ms.
    const tDep = Date.now();
    let depOk = 0;
    await pool(
        [...full.values()].filter((r) => r.data),
        async (r) => {
            r.data.dependents = await dependentsOf(r.data.name);
            if (r.data.dependents) depOk++;
        },
        ECOSYSTEMS_CONCURRENCY
    );
    log(`usado por (ecosyste.ms): ${depOk}/${full.size} en ${Math.round((Date.now() - tDep) / 1000)} s`);
    const extra = [...finalists].filter((n) => !full.has(n));
    await pool(extra, async (n) => {
        const r = await collectPackage(n, true);
        if (r) light.set(n, r);
    });

    const detailOf = (n) => full.get(n) ?? light.get(n);
    const prevStars = (n) => previous?.starsIndex?.[n] ?? previous?.packages?.[n]?.stars ?? null;
    const toItem = (n) => {
        const d = detailOf(n);
        const g = growth.get(n);
        if (!d || !g) return null;
        const stars = d.repo?.stars ?? null;
        const before = prevStars(n);
        return {
            name: n,
            description: d.description,
            version: d.version,
            weeklyDownloads: g.weekly,
            growth: Math.round(g.growth * 1000) / 1000,
            stars,
            starsDelta: stars !== null && before !== null ? stars - before : null
        };
    };

    const byItem = new Map();
    const itemOf = (n) => {
        if (!byItem.has(n)) byItem.set(n, toItem(n));
        return byItem.get(n);
    };
    const trending = { overall: [], byCategory: {}, bySubcategory: {} };
    for (const s of subs) {
        trending.bySubcategory[s.key] = bySub[s.key].map(itemOf).filter(Boolean);
        const cat = (trending.byCategory[s.catId] ??= []);
        for (const it of trending.bySubcategory[s.key]) if (!cat.some((x) => x.name === it.name)) cat.push(it);
    }
    const sortG = (a, b) => b.growth - a.growth;
    for (const k of Object.keys(trending.byCategory)) trending.byCategory[k] = trending.byCategory[k].sort(sortG).slice(0, TOP_CATEGORY);
    const seen = new Set();
    trending.overall = Object.values(trending.byCategory)
        .flat()
        .sort(sortG)
        .filter((x) => !seen.has(x.name) && seen.add(x.name))
        .slice(0, TOP_OVERALL);

    const packages = {};
    const starsIndex = {};
    for (const [n, r] of full) {
        if (r.data) packages[n] = r.data;
        if (r.repo?.stars != null) starsIndex[n] = r.repo.stars;
    }
    for (const [n, r] of light) if (r.repo?.stars != null) starsIndex[n] = r.repo.stars;

    return {
        generatedAt: new Date().toISOString(),
        previousGeneratedAt: previous?.generatedAt ?? null,
        packages,
        starsIndex,
        trending
    };
}

async function write(snapshot) {
    const json = JSON.stringify(snapshot);
    for (const f of OUT_FILES) {
        await mkdir(dirname(f), { recursive: true });
        await writeFile(f, json);
    }
}

// Regenerar cuesta varios minutos de build. Los despliegues normales reutilizan la instantánea ya
// publicada; solo se regenera si tiene más de SNAPSHOT_MAX_AGE_DAYS días, si no existe o si se
// fuerza con SNAPSHOT_FORCE=1 (el rebuild semanal cae solo en el caso "más de 6 días").
const MAX_AGE_MS = (Number(process.env.SNAPSHOT_MAX_AGE_DAYS) || 6) * 86400e3;
const published = process.env.SNAPSHOT_FORCE === '1' ? null : await loadPrevious();
const publishedAge = published?.generatedAt ? Date.now() - Date.parse(published.generatedAt) : Infinity;
if (published?.packages && Object.keys(published.packages).length > 0 && publishedAge < MAX_AGE_MS) {
    log(`se reutiliza la instantánea publicada (${published.generatedAt}, ${Math.round(publishedAge / 3600e3)} h)`);
    await write(published);
    process.exit(0);
}

let snapshot;
try {
    snapshot = await main();
    if (Object.keys(snapshot.packages).length === 0 && published?.packages) {
        log('la regeneración no reunió paquetes: se conserva la instantánea publicada');
        snapshot = published;
    }
    log(`listo en ${Math.round((Date.now() - started) / 1000)} s: ${Object.keys(snapshot.packages).length} paquetes`);
} catch (e) {
    console.warn('[snapshot] falló, se escribe instantánea vacía:', e?.message ?? e);
    snapshot = { generatedAt: null, packages: {} };
}
try {
    await write(snapshot);
} catch (e) {
    console.warn('[snapshot] no se pudo escribir:', e?.message ?? e);
}
process.exit(0);
