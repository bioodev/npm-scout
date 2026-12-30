import { fetchWithTimeout } from './fetch-with-timeout';
/**
 * Best of JS API Integration
 * Fetches trending projects, rankings, and project details from Best of JS
 * API Documentation: https://bestofjs.org/api
 */

interface BestOfJSProject {
    name: string;
    full_name: string;
    description: string;
    stars: number;
    trends: {
        daily?: number;
        weekly?: number;
        monthly?: number;
        yearly?: number;
    };
    tags: string[];
    npm?: string;
    repository?: string;
}

interface BestOfJSTag {
    code: string;
    name: string;
    counter: number;
}

interface BestOfJSResponse {
    projects: BestOfJSProject[];
    tags: BestOfJSTag[];
}

const BESTOFJS_API_BASE = 'https://bestofjs-api-v2.vercel.app/api';
const CACHE_DURATION = parseInt(process.env.CACHE_MAX_AGE || '3600', 10) * 1000; // Convert to ms

// Simple in-memory cache
const cache = new Map<string, { data: any; timestamp: number }>();

function getCached<T>(key: string): T | null {
    const cached = cache.get(key);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > CACHE_DURATION) {
        cache.delete(key);
        return null;
    }

    return cached.data as T;
}

function setCache<T>(key: string, data: T): void {
    cache.set(key, { data, timestamp: Date.now() });
}

/**
 * Fetch trending projects from Best of JS
 */
export async function fetchTrendingProjects(limit = 10): Promise<BestOfJSProject[]> {
    const cacheKey = `trending:${limit}`;
    const cached = getCached<BestOfJSProject[]>(cacheKey);
    if (cached) return cached;

    try {
        const response = await fetchWithTimeout(`${BESTOFJS_API_BASE}/projects?sort=monthly&limit=${limit}`);
        if (!response.ok) throw new Error('Failed to fetch trending projects');

        const data: BestOfJSResponse = await response.json();
        const projects = data.projects || [];

        setCache(cacheKey, projects);
        return projects;
    } catch (error) {
        console.error('Error fetching trending projects from Best of JS:', error);
        return [];
    }
}

/**
 * Fetch projects by tag
 */
export async function fetchProjectsByTag(tag: string, limit = 20): Promise<BestOfJSProject[]> {
    const cacheKey = `tag:${tag}:${limit}`;
    const cached = getCached<BestOfJSProject[]>(cacheKey);
    if (cached) return cached;

    try {
        const response = await fetchWithTimeout(`${BESTOFJS_API_BASE}/projects?tags=${tag}&limit=${limit}`);
        if (!response.ok) throw new Error(`Failed to fetch projects for tag: ${tag}`);

        const data: BestOfJSResponse = await response.json();
        const projects = data.projects || [];

        setCache(cacheKey, projects);
        return projects;
    } catch (error) {
        console.error(`Error fetching projects for tag ${tag}:`, error);
        return [];
    }
}

/**
 * Fetch all available tags
 */
export async function fetchTags(): Promise<BestOfJSTag[]> {
    const cacheKey = 'tags:all';
    const cached = getCached<BestOfJSTag[]>(cacheKey);
    if (cached) return cached;

    try {
        const response = await fetchWithTimeout(`${BESTOFJS_API_BASE}/tags`);
        if (!response.ok) throw new Error('Failed to fetch tags');

        const data: BestOfJSResponse = await response.json();
        const tags = data.tags || [];

        setCache(cacheKey, tags);
        return tags;
    } catch (error) {
        console.error('Error fetching tags from Best of JS:', error);
        return [];
    }
}

/**
 * Search projects by name or description
 */
export async function searchProjects(query: string, limit = 20): Promise<BestOfJSProject[]> {
    const cacheKey = `search:${query}:${limit}`;
    const cached = getCached<BestOfJSProject[]>(cacheKey);
    if (cached) return cached;

    try {
        const response = await fetchWithTimeout(`${BESTOFJS_API_BASE}/projects?query=${encodeURIComponent(query)}&limit=${limit}`);
        if (!response.ok) throw new Error('Failed to search projects');

        const data: BestOfJSResponse = await response.json();
        const projects = data.projects || [];

        setCache(cacheKey, projects);
        return projects;
    } catch (error) {
        console.error(`Error searching projects for "${query}":`, error);
        return [];
    }
}

/**
 * Map Best of JS tag to our category system
 */
export function mapTagToCategory(tag: string): string | null {
    const tagMap: Record<string, string> = {
        'react': 'web-development',
        'vue': 'web-development',
        'angular': 'web-development',
        'nodejs-framework': 'backend-apis',
        'state': 'state-management',
        'testing': 'testing',
        'build': 'devops',
        'chart': 'data-visualization',
        'form': 'forms',
        'i18n': 'i18n',
        'animation': 'web-development',
        'css': 'web-development',
        'orm': 'backend-apis',
        'graphql': 'backend-apis'
    };

    return tagMap[tag] || null;
}
