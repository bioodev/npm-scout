import { Hono } from 'hono';
import { npmFetcher } from '../services/npm-fetcher';

export const retryRoute = new Hono();

// Retry GitHub data fetch for a specific package
retryRoute.post('/github/:package', async (c) => {
    const packageName = c.req.param('package');

    console.log(`[Retry API] Received retry request for ${packageName}`);

    try {
        // Fetch registry data to get repository URL
        const registryData = await npmFetcher.fetchRegistryData(packageName);

        if (!registryData?.repository) {
            console.warn(`[Retry API] No repository found for ${packageName}`);
            return c.json({ error: 'No repository URL found' }, 404);
        }

        // Extract repository URL
        const repoUrl = typeof registryData.repository === 'string'
            ? registryData.repository
            : registryData.repository?.url;

        if (!repoUrl) {
            console.warn(`[Retry API] Invalid repository data for ${packageName}`);
            return c.json({ error: 'Invalid repository URL' }, 400);
        }

        console.log(`[Retry API] Retrying GitHub fetch for ${packageName} (${repoUrl})`);

        // Retry GitHub stats with 3 attempts
        const githubData = await npmFetcher.fetchGitHubStats(repoUrl, 3);

        if (!githubData) {
            console.error(`[Retry API] Failed to fetch GitHub data for ${packageName} after retries`);
            return c.json({ error: 'Failed to fetch GitHub data' }, 500);
        }

        console.log(`[Retry API] Successfully fetched GitHub data for ${packageName}`);
        return c.json({ github: githubData });
    } catch (error) {
        console.error(`[Retry API] Error processing retry for ${packageName}:`, error);
        return c.json({ error: 'Internal server error' }, 500);
    }
});
