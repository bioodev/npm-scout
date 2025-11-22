import { Hono } from 'hono';
import { npmFetcher } from '../services/npm-fetcher';
import { cacheMiddleware } from '../middleware/cache';

export const compareRoute = new Hono();

compareRoute.post('/', cacheMiddleware(), async (c) => {
    const body = await c.req.json();
    const { packages, language = 'en-US' } = body;

    if (!packages || !Array.isArray(packages) || packages.length === 0) {
        return c.json({ comparison: { packages: [] } });
    }

    const dataMap = await npmFetcher.fetchBatch(packages);

    const results = await Promise.all(packages.map(async (name: string) => {
        const info = dataMap[name];
        if (!info) return null;

        // Map language to npm-compare format (en-US or es-ES)
        const npmCompareLanguage = language.startsWith('es') ? 'es-ES' : 'en-US';

        const [downloads, bundleSize, registryData, jsDelivr, jsr, packagePhobia, snykScore, relatedPackages] = await Promise.all([
            npmFetcher.fetchDownloads(name),
            npmFetcher.fetchBundleSize(name, info.collected.metadata.version),
            npmFetcher.fetchRegistryData(name),
            npmFetcher.fetchJsDelivrStats(name),
            npmFetcher.fetchJsrStats(name, info.collected.metadata.description, info.collected.metadata.links.repository),
            npmFetcher.fetchPackagePhobia(name, info.collected.metadata.version),
            npmFetcher.fetchSnykScore(name),
            npmFetcher.fetchRelatedPackages(name, npmCompareLanguage)
        ]);

        // Use registry data for most up-to-date version and time
        const latestVersion = registryData?.['dist-tags']?.latest || info.collected.metadata.version;
        const lastUpdate = registryData?.time?.[latestVersion] || registryData?.time?.modified || info.collected.metadata.date;

        return {
            name: info.collected.metadata.name,
            version: latestVersion,
            downloads: {
                ...downloads
            },
            stars: info.collected.github?.starsCount || 0,
            openIssues: info.collected.github?.issues?.openCount || 0,
            snykScore: snykScore,
            relatedPackages: relatedPackages,
            lastUpdate: lastUpdate,
            license: info.collected.metadata.license,
            npmUrl: info.collected.metadata.links.npm,
            repositoryUrl: info.collected.metadata.links.repository,
            description: info.collected.metadata.description,
            readme: info.collected.metadata.readme || registryData?.readme || '',
            // New NPM metadata fields
            keywords: registryData?.keywords || [],
            unpackedSize: registryData?.unpackedSize,
            fileCount: registryData?.fileCount,
            lastPublish: registryData?.lastPublish,
            jsDelivr: jsDelivr ? {
                hits: jsDelivr.jsDelivrHits,
                moduleTypes: jsDelivr.moduleTypes
            } : null,
            jsr: jsr ? {
                scope: jsr.scope,
                name: jsr.name,
                score: jsr.score
            } : null,
            bundleSize: bundleSize ? {
                size: bundleSize.size,
                gzip: bundleSize.gzip,
                dependencyCount: bundleSize.dependencyCount
            } : null,
            packagePhobia: packagePhobia ? {
                publishSize: packagePhobia.publish?.bytes,
                publishSizePretty: packagePhobia.publish?.pretty,
                installSize: packagePhobia.install?.bytes,
                installSizePretty: packagePhobia.install?.pretty,
                publishFiles: packagePhobia.publish?.files,
                installFiles: packagePhobia.install?.files
            } : null,
            links: {
                npm: info.collected.metadata.links.npm,
                homepage: info.collected.metadata.links.homepage,
                repository: info.collected.metadata.links.repository,
                snyk: `https://security.snyk.io/package/npm/${name}`,
                npmtrends: `https://npmtrends.com/${name}`,
                bundlephobia: `https://bundlephobia.com/package/${name}@${latestVersion}`,
                jsdelivr: `https://www.jsdelivr.com/package/npm/${name}`,
                jsr: jsr ? `https://jsr.io/@${jsr.scope}/${jsr.name}` : null,
                packagephobia: `https://packagephobia.com/result?p=${name}`
            }
        };
    }));

    return c.json({
        comparison: {
            packages: results.filter(p => p !== null)
        }
    });
});
