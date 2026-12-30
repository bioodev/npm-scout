import { fetchWithTimeout } from './fetch-with-timeout';
import fuzzysort from 'fuzzysort';

// Índice público "npm-search" de Algolia (el que usan jsDelivr y los buscadores de paquetes npm).
// Esta es la clave pública de SOLO BÚSQUEDA que el propio sitio envía desde el navegador:
// no es un secreto ni da permisos de escritura. Ver .gitleaksignore.
const ALGOLIA_NPM_SEARCH_APP_ID = 'OFCNCOG2CU';
const ALGOLIA_NPM_SEARCH_PUBLIC_KEY = 'f54e21fa3a2a0160595bb058179bfb1e';
const ALGOLIA_NPM_SEARCH_URL =
    `https://ofcncog2cu-dsn.algolia.net/1/indexes/npm-search/query` +
    `?x-algolia-agent=Algolia%20for%20JavaScript%20(3.35.1)%3B%20Browser%20(lite)` +
    `&x-algolia-application-id=${ALGOLIA_NPM_SEARCH_APP_ID}` +
    `&x-algolia-api-key=${ALGOLIA_NPM_SEARCH_PUBLIC_KEY}`;

export class NpmDataFetcher {
    async search(query: string) {
        try {
            // Search npms.io first (fast, good quality results)
            const response = await fetchWithTimeout(`https://api.npms.io/v2/search?q=${encodeURIComponent(query)}&size=10`);
            if (!response.ok) return [];
            const data = await response.json();

            let results = data.results.map((item: any) => ({
                name: item.package.name,
                description: item.package.description,
                version: item.package.version,
                score: item.score.final,
                readme: item.package.readme
            }));

            // If we have few results (< 3), complement with npm registry search
            if (results.length < 3) {
                console.log(`[Search] npms.io returned ${results.length} results, complementing with npm registry search...`);
                try {
                    const registryResponse = await fetchWithTimeout(`https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(query)}&size=20`);

                    let registryData;
                    if (registryResponse.ok) {
                        registryData = await registryResponse.json();
                    } else {
                        // Fallback to npmmirror search
                        console.log(`[Search] npm registry search failed, trying npmmirror...`);
                        const mirrorResponse = await fetchWithTimeout(`https://registry.npmmirror.com/-/v1/search?text=${encodeURIComponent(query)}&size=20`);
                        if (!mirrorResponse.ok) throw new Error('Both npm registry and npmmirror search failed');
                        registryData = await mirrorResponse.json();
                        console.log(`[npmmirror] Successfully searched for "${query}"`);
                    }

                    // Get existing package names to avoid duplicates
                    const existingNames = new Set(results.map((r: any) => r.name));

                    // Prepare registry results for fuzzy search
                    const registryResults = registryData.objects
                        .filter((obj: any) => !existingNames.has(obj.package.name))
                        .map((obj: any) => ({
                            name: obj.package.name,
                            description: obj.package.description || '',
                            version: obj.package.version,
                            downloads: {
                                weekly: obj.downloads?.weekly || 0,
                                monthly: obj.downloads?.monthly || 0,
                                yearly: 0
                            }
                        }));

                    // Use fuzzysort to score and rank registry results
                    const fuzzyResults = fuzzysort.go(query, registryResults, {
                        keys: ['name', 'description'],
                        threshold: -10000, // Be more lenient with threshold
                        limit: 10,
                        scoreFn: (r: any) => {
                            // Prioritize name matches over description matches
                            const nameScore = r[0]?.score || -10000;
                            const descScore = r[1]?.score || -10000;

                            // Get the original search score from npm registry
                            const originalIndex = registryResults.indexOf(r.obj);
                            // Boost based on original position (earlier = better)
                            const positionBoost = (20 - originalIndex) * 50;

                            return Math.max(nameScore * 3, descScore) + positionBoost;
                        }
                    });

                    // Convert fuzzysort results to our format with normalized scores
                    const scoredRegistryResults = fuzzyResults.map((result: any) => ({
                        ...result.obj,
                        // Normalize fuzzysort score (0-1 range, higher is better)
                        score: Math.max(0, Math.min(1, (result.score + 10000) / 10000 * 0.8))
                    }));

                    results = [...results, ...scoredRegistryResults].slice(0, 10);
                } catch (registryError) {
                    console.warn(`[Search] Failed to fetch from npm registry:`, registryError);
                }
            }

            // Fetch downloads for top 5 npms.io results (they don't have downloads yet)
            const npmsResults = results.filter((r: any) => !r.downloads);
            const topNpmsResults = npmsResults.slice(0, 5);

            if (topNpmsResults.length > 0) {
                const downloads = await Promise.all(
                    topNpmsResults.map((pkg: any) => this.fetchDownloads(pkg.name))
                );

                // Add downloads to npms.io results
                let downloadIndex = 0;
                results = results.map((pkg: any) => {
                    if (!pkg.downloads && downloadIndex < downloads.length) {
                        return { ...pkg, downloads: downloads[downloadIndex++] };
                    }
                    return pkg.downloads ? pkg : { ...pkg, downloads: { weekly: 0, monthly: 0, yearly: 0 } };
                });
            }

            return results;
        } catch (e) {
            console.error('Search error:', e);
            return [];
        }
    }

    async fetchRelatedPackages(packageName: string, language: string = 'en-US') {
        try {
            const response = await fetchWithTimeout(`https://npm-compare.com/0_api/${language}/packageDetail/${encodeURIComponent(packageName)}.json`);
            if (!response.ok) return null;
            const data = await response.json();

            return {
                packages: data.related_package_names || [],
                description: data.related_package_desc || ''
            };
        } catch (e) {
            console.warn(`[npm-compare] Failed to fetch related packages for ${packageName}:`, e);
            return null;
        }
    }

    async fetchPackageInfo(packageName: string) {
        try {
            const response = await fetchWithTimeout(`https://api.npms.io/v2/package/${encodeURIComponent(packageName)}`);
            if (!response.ok) return null;
            const data = await response.json();
            let readme = data.collected?.metadata?.readme || '';

            // Fallback to NPM registry if README is missing
            if (!readme) {
                try {
                    const registryData = await this.fetchRegistryData(packageName);
                    if (registryData && registryData.readme) {
                        readme = registryData.readme;
                    }
                } catch (e) {
                    console.warn(`Failed to fetch fallback README for ${packageName}`, e);
                }
            }

            return {
                ...data,
                readme
            };
        } catch (e) {
            console.error(`Error fetching ${packageName}:`, e);
            return null;
        }
    }

    async fetchBatch(packageNames: string[]) {
        try {
            // npms.io supports mget
            const response = await fetchWithTimeout('https://api.npms.io/v2/package/mget', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(packageNames)
            });

            if (!response.ok) return {};
            return response.json();
        } catch (e) {
            console.error('Batch fetch error:', e);
            return {};
        }
    }

    async fetchBundleSize(packageName: string, version: string) {
        try {
            const response = await fetchWithTimeout(
                `https://bundlephobia.com/api/size?package=${packageName}@${version}`,
                {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
                        'X-Bundlephobia-User': 'bundlephobia website',
                    }
                }
            );
            if (!response.ok) return null;
            return response.json();
        } catch (e) {
            return null;
        }
    }

    async fetchPackagePhobia(packageName: string, version: string) {
        try {
            console.log(`[PackagePhobia] Fetching data for ${packageName}@${version}`);
            const response = await fetchWithTimeout(
                `https://packagephobia.com/v2/api.json?p=${packageName}@${version}`,
                {
                    headers: {
                        'User-Agent': 'npm-scout (+https://github.com/bioodev/npm-scout)'
                    }
                }
            );
            if (!response.ok) {
                console.warn(`[PackagePhobia] Failed to fetch ${packageName}: ${response.status}`);
                return null;
            }
            const data = await response.json();
            console.log(`[PackagePhobia] Successfully fetched ${packageName}:`, {
                publishSize: data.publish?.pretty,
                installSize: data.install?.pretty
            });
            return data;
        } catch (e) {
            console.error(`[PackagePhobia] Error fetching ${packageName}:`, e);
            return null;
        }
    }

    async fetchDownloads(packageName: string) {
        try {
            const [weekly, monthly, yearly] = await Promise.all([
                fetchWithTimeout(`https://api.npmjs.org/downloads/point/last-week/${packageName}`).then(r => r.ok ? r.json() : null),
                fetchWithTimeout(`https://api.npmjs.org/downloads/point/last-month/${packageName}`).then(r => r.ok ? r.json() : null),
                fetchWithTimeout(`https://api.npmjs.org/downloads/point/last-year/${packageName}`).then(r => r.ok ? r.json() : null)
            ]);

            return {
                weekly: weekly?.downloads || 0,
                monthly: monthly?.downloads || 0,
                yearly: yearly?.downloads || 0
            };
        } catch (e) {
            return {
                weekly: 0,
                monthly: 0,
                yearly: 0
            };
        }
    }

    async fetchRegistryData(packageName: string) {
        try {
            console.log(`[NPM Registry] Fetching data for ${packageName}`);
            const response = await fetchWithTimeout(`https://registry.npmjs.org/${packageName}`);
            if (!response.ok) {
                console.warn(`[NPM Registry] Failed to fetch ${packageName}: ${response.status}, trying npmmirror...`);
                // Fallback 1: npmmirror
                const mirrorResponse = await fetchWithTimeout(`https://registry-direct.npmmirror.com/${encodeURIComponent(packageName)}/latest`);
                if (!mirrorResponse.ok) {
                    console.warn(`[npmmirror] Failed to fetch ${packageName}, trying cnpmjs...`);
                    // Fallback 2: cnpmjs.org
                    const cnpmResponse = await fetchWithTimeout(`https://r.cnpmjs.org/${encodeURIComponent(packageName)}`);
                    if (!cnpmResponse.ok) return null;
                    console.log(`[cnpmjs] Successfully fetched ${packageName}`);
                    return await cnpmResponse.json();
                }
                console.log(`[npmmirror] Successfully fetched ${packageName}`);
                return await mirrorResponse.json();
            }
            const data = await response.json();
            console.log(`[NPM Registry] Successfully fetched ${packageName}`);

            // Extract additional metadata
            const latestVersion = data['dist-tags']?.latest || Object.keys(data.versions || {}).pop();
            const versionData = latestVersion ? data.versions?.[latestVersion] : null;

            return {
                ...data,
                // Add extracted fields for easy access
                keywords: versionData?.keywords || [],
                repository: versionData?.repository || data.repository,
                homepage: versionData?.homepage || data.homepage
            };
        } catch (e) {
            console.error(`[NPM Registry] Error fetching ${packageName}:`, e);
            // Fallback 1: npmmirror on error
            try {
                const mirrorResponse = await fetchWithTimeout(`https://registry-direct.npmmirror.com/${encodeURIComponent(packageName)}/latest`);
                if (!mirrorResponse.ok) {
                    console.warn(`[npmmirror] Failed to fetch ${packageName} after error, trying cnpmjs...`);
                    // Fallback 2: cnpmjs.org on error
                    try {
                        const cnpmResponse = await fetchWithTimeout(`https://r.cnpmjs.org/${encodeURIComponent(packageName)}`);
                        if (!cnpmResponse.ok) return null;
                        console.log(`[cnpmjs] Successfully fetched ${packageName} after errors`);
                        return await cnpmResponse.json();
                    } catch (cnpmError) {
                        console.error(`[cnpmjs] Also failed for ${packageName}:`, cnpmError);
                        return null;
                    }
                }
                console.log(`[npmmirror] Successfully fetched ${packageName} after error`);
                return await mirrorResponse.json();
            } catch (mirrorError) {
                console.error(`[npmmirror] Also failed for ${packageName}:`, mirrorError);
                // Final attempt: cnpmjs.org
                try {
                    const cnpmResponse = await fetchWithTimeout(`https://r.cnpmjs.org/${encodeURIComponent(packageName)}`);
                    if (!cnpmResponse.ok) return null;
                    console.log(`[cnpmjs] Successfully fetched ${packageName} as final fallback`);
                    return await cnpmResponse.json();
                } catch (cnpmError) {
                    console.error(`[cnpmjs] Final fallback also failed for ${packageName}:`, cnpmError);
                    return null;
                }
            }
        }
    }

    async fetchDownloadTrends(packageName: string) {
        try {
            const response = await fetchWithTimeout(`https://api.npmjs.org/downloads/range/last-year/${packageName}`);
            if (!response.ok) return [];
            const data = await response.json();

            if (!data.downloads || !Array.isArray(data.downloads)) return [];

            // Aggregate to weekly data points to reduce data size
            const weeklyData: { date: string; count: number }[] = [];
            let currentWeekTotal = 0;
            let daysInWeek = 0;
            let weekStartDate = '';

            data.downloads.forEach((day: any, index: number) => {
                if (daysInWeek === 0) weekStartDate = day.day;
                currentWeekTotal += day.downloads;
                daysInWeek++;

                if (daysInWeek === 7 || index === data.downloads.length - 1) {
                    weeklyData.push({
                        date: weekStartDate,
                        count: currentWeekTotal
                    });
                    currentWeekTotal = 0;
                    daysInWeek = 0;
                }
            });

            // Remove the last data point as it's likely an incomplete week causing a drop
            if (weeklyData.length > 0) {
                weeklyData.pop();
            }

            return weeklyData;
        } catch (e) {
            return [];
        }
    }

    async fetchCdnTrends(packageName: string) {
        try {
            const response = await fetchWithTimeout(`https://data.jsdelivr.com/v1/package/npm/${packageName}/stats/date/year`);
            if (!response.ok) return [];
            const data = await response.json();

            if (!data.dates) return [];

            // Convert object to array and sort by date
            const dailyData = Object.entries(data.dates)
                .map(([date, stats]: [string, any]) => ({
                    date,
                    count: stats.total || 0
                }))
                .sort((a, b) => a.date.localeCompare(b.date));

            // Aggregate to weekly data points
            const weeklyData: { date: string; count: number }[] = [];
            let currentWeekTotal = 0;
            let daysInWeek = 0;
            let weekStartDate = '';

            dailyData.forEach((day: any, index: number) => {
                if (daysInWeek === 0) weekStartDate = day.date;
                currentWeekTotal += day.count;
                daysInWeek++;

                if (daysInWeek === 7 || index === dailyData.length - 1) {
                    weeklyData.push({
                        date: weekStartDate,
                        count: currentWeekTotal
                    });
                    currentWeekTotal = 0;
                    daysInWeek = 0;
                }
            });

            // Remove the last data point as it's likely an incomplete week causing a drop
            if (weeklyData.length > 0) {
                weeklyData.pop();
            }

            return weeklyData;
        } catch (e) {
            return [];
        }
    }

    async fetchJsDelivrStats(packageName: string) {
        try {
            const response = await fetchWithTimeout(ALGOLIA_NPM_SEARCH_URL, {
                method: 'POST',
                headers: {
                    'Accept-Language': 'es-419,es;q=0.5',
                    'Connection': 'keep-alive',
                    'Origin': 'https://www.jsdelivr.com',
                    'Referer': 'https://www.jsdelivr.com/',
                    'content-type': 'application/x-www-form-urlencoded'
                },
                body: JSON.stringify({
                    params: `query=${packageName}&page=0&hitsPerPage=1&attributesToHighlight=%5B%5D&attributesToRetrieve=%5B%22jsDelivrHits%22%2C%22moduleTypes%22%5D&analyticsTags=%5B%22jsdelivr%22%5D`
                })
            });

            if (!response.ok) return null;
            const data = await response.json();
            return data.hits?.[0] || null;
        } catch (e) {
            return null;
        }
    }

    async fetchJsrStats(packageName: string, npmDescription?: string, npmGitHubRepo?: string) {
        try {
            const response = await fetchWithTimeout(`https://api.jsr.io/packages?query=${encodeURIComponent(packageName)}`);
            if (!response.ok) return null;
            const data = await response.json();

            if (!data.items || data.items.length === 0) return null;

            // Helper to extract owner/repo from GitHub URL
            const extractGitHubRepo = (url?: string): string | null => {
                if (!url) return null;
                const match = url.match(/github\.com\/([^\/]+\/[^\/]+)/);
                return match ? match[1].replace(/\.git$/, '').toLowerCase() : null;
            };

            const npmRepo = extractGitHubRepo(npmGitHubRepo);

            // Strategy 1: Exact name match with GitHub repo validation
            for (const item of data.items) {
                if (item.name !== packageName) continue;

                // If we have GitHub repo info, validate it matches
                if (npmRepo && item.githubRepository) {
                    const jsrRepo = `${item.githubRepository.owner}/${item.githubRepository.name}`.toLowerCase();
                    if (jsrRepo === npmRepo) {
                        return {
                            scope: item.scope,
                            name: item.name,
                            score: item.score
                        };
                    }
                }

                // If no GitHub info available, accept exact name match only if it's the official scope
                // (e.g., @hono/hono for hono package)
                if (item.scope === packageName) {
                    return {
                        scope: item.scope,
                        name: item.name,
                        score: item.score
                    };
                }
            }

            // Strategy 2: GitHub repository match (even if name differs)
            if (npmRepo) {
                for (const item of data.items) {
                    if (!item.githubRepository) continue;

                    const jsrRepo = `${item.githubRepository.owner}/${item.githubRepository.name}`.toLowerCase();
                    if (jsrRepo === npmRepo) {
                        return {
                            scope: item.scope,
                            name: item.name,
                            score: item.score
                        };
                    }
                }
            }

            // No confident match found
            return null;
        } catch (e) {
            return null;
        }
    }

    async fetchSnykScore(packageName: string) {
        try {
            const response = await fetchWithTimeout(`https://security.snyk.io/package/npm/${packageName}`, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (compatible; npm-scout/0.1; +https://github.com/bioodev/npm-scout)'
                }
            });
            if (!response.ok) return null;
            const html = await response.text();

            // Extract score from HTML using regex
            const scoreMatch = html.match(/score-number[^>]*>(\d+)\/100/);
            if (scoreMatch && scoreMatch[1]) {
                return parseInt(scoreMatch[1], 10);
            }
            return null;
        } catch (e) {
            console.error(`[Snyk] Error fetching ${packageName}:`, e);
            return null;
        }
    }

    async fetchGitHubStats(repoUrl: string, retries = 1): Promise<any> {
        return this.fetchGitHubStatsWithRetry(repoUrl, retries, 1);
    }

    private async fetchGitHubStatsWithRetry(repoUrl: string, maxRetries: number, attempt: number): Promise<any> {
        try {
            // Extract owner and repo from GitHub URL
            const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
            if (!match) {
                console.warn(`[GitHub] Invalid repository URL: ${repoUrl}`);
                return null;
            }

            const [, owner, repo] = match;
            const cleanRepo = repo.replace(/\.git$/, '');
            const repoFullName = `${owner}/${cleanRepo}`;

            console.log(`[GitHub] Attempt ${attempt}/${maxRetries} for ${repoFullName}`);

            const headers: Record<string, string> = {
                'Accept': 'application/vnd.github.v3+json',
                'User-Agent': 'npm-scout'
            };

            // Token opcional (solo servidor) para subir el límite de la API de GitHub de 60 a 5000 req/h.
            if (process.env.GITHUB_TOKEN) {
                headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
            }

            // Fetch multiple endpoints in parallel (all public, no auth needed)
            const [repoData, commits, prs, issues, releases] = await Promise.all([
                fetchWithTimeout(`https://api.github.com/repos/${owner}/${cleanRepo}`, { headers })
                    .then(r => {
                        console.log(`[GitHub] Repo data status for ${repoFullName}: ${r.status}`);
                        return r.ok ? r.json() : null;
                    }),
                fetchWithTimeout(`https://api.github.com/repos/${owner}/${cleanRepo}/commits?per_page=100&since=${new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()}`, { headers })
                    .then(r => {
                        console.log(`[GitHub] Commits status for ${repoFullName}: ${r.status}`);
                        return r.ok ? r.json() : [];
                    }),
                fetchWithTimeout(`https://api.github.com/repos/${owner}/${cleanRepo}/pulls?state=all&per_page=100`, { headers })
                    .then(r => {
                        console.log(`[GitHub] PRs status for ${repoFullName}: ${r.status}`);
                        return r.ok ? r.json() : [];
                    }),
                fetchWithTimeout(`https://api.github.com/repos/${owner}/${cleanRepo}/issues?state=all&per_page=100`, { headers })
                    .then(r => {
                        console.log(`[GitHub] Issues status for ${repoFullName}: ${r.status}`);
                        return r.ok ? r.json() : [];
                    }),
                fetchWithTimeout(`https://api.github.com/repos/${owner}/${cleanRepo}/releases?per_page=5`, { headers })
                    .then(r => {
                        console.log(`[GitHub] Releases status for ${repoFullName}: ${r.status}`);
                        return r.ok ? r.json() : [];
                    })
            ]);

            if (!repoData) {
                throw new Error(`Failed to fetch repository data for ${repoFullName}`);
            }

            // Calculate metrics
            const openPRs = prs.filter((pr: any) => pr.state === 'open').length;
            const closedPRs = prs.filter((pr: any) => pr.state === 'closed').length;
            const openIssues = issues.filter((issue: any) => !issue.pull_request && issue.state === 'open').length;
            const closedIssues = issues.filter((issue: any) => !issue.pull_request && issue.state === 'closed').length;

            // Active contributors (last 30 days)
            const activeContributors = new Set(
                commits.map((commit: any) => commit.author?.login).filter(Boolean)
            ).size;

            const result = {
                stars: repoData.stargazers_count,
                watchers: repoData.watchers_count,
                commitsLastMonth: commits.length,
                openPRs,
                closedPRs,
                openIssues,
                closedIssues,
                activeContributors,
                latestRelease: releases[0] ? {
                    version: releases[0].tag_name,
                    date: releases[0].published_at,
                    name: releases[0].name
                } : null
            };

            console.log(`[GitHub] ✓ Success for ${repoFullName}:`, {
                stars: result.stars,
                commits: result.commitsLastMonth,
                prs: `${result.openPRs}/${result.closedPRs}`,
                issues: `${result.openIssues}/${result.closedIssues}`,
                contributors: result.activeContributors
            });

            return result;
        } catch (e) {
            console.error(`[GitHub] ✗ Attempt ${attempt}/${maxRetries} failed:`, e);

            // Retry with exponential backoff
            if (attempt < maxRetries) {
                const delay = Math.pow(2, attempt - 1) * 1000; // 1s, 2s, 4s...
                console.log(`[GitHub] Retrying in ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
                return this.fetchGitHubStatsWithRetry(repoUrl, maxRetries, attempt + 1);
            }

            console.error(`[GitHub] ✗ All ${maxRetries} attempts failed for ${repoUrl}`);
            return null;
        }
    }
}

export const npmFetcher = new NpmDataFetcher();
