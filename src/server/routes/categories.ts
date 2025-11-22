import { Hono } from 'hono';
import { cacheMiddleware } from '../middleware/cache';
import categories from '../../data/categories.json';
import curatedComparisons from '../../data/curated-comparisons.json';
import { fetchTrendingProjects, fetchProjectsByTag, fetchTags } from '../services/bestofjs-fetcher';

export const categoriesRoute = new Hono();

// Get all categories
categoriesRoute.get('/', cacheMiddleware(), async (c) => {
    return c.json({
        categories: categories.categories
    });
});

// Get a specific category by ID
categoriesRoute.get('/:id', cacheMiddleware(), async (c) => {
    const { id } = c.req.param();
    const category = categories.categories.find(cat => cat.id === id);

    if (!category) {
        return c.json({ error: 'Category not found' }, 404);
    }

    return c.json({ category });
});

// Get packages for a specific subcategory
categoriesRoute.get('/:categoryId/:subcategoryId/packages', cacheMiddleware(), async (c) => {
    const { categoryId, subcategoryId } = c.req.param();

    const category = categories.categories.find(cat => cat.id === categoryId);
    if (!category) {
        return c.json({ error: 'Category not found' }, 404);
    }

    const subcategory = category.subcategories.find(sub => sub.id === subcategoryId);
    if (!subcategory) {
        return c.json({ error: 'Subcategory not found' }, 404);
    }

    return c.json({
        subcategory: {
            id: subcategory.id,
            name: subcategory.name,
            consolidated: subcategory.consolidated,
            trending: subcategory.trending
        }
    });
});

// Get curated comparisons
categoriesRoute.get('/comparisons/curated', cacheMiddleware(), async (c) => {
    const featured = c.req.query('featured');

    let comparisons = curatedComparisons.comparisons;

    if (featured === 'true') {
        comparisons = comparisons.filter(comp => comp.featured);
    }

    return c.json({ comparisons });
});

// Get trending comparisons from Best of JS
categoriesRoute.get('/comparisons/trending', cacheMiddleware(), async (c) => {
    try {
        const limit = parseInt(c.req.query('limit') || '10', 10);
        const projects = await fetchTrendingProjects(limit);

        return c.json({
            trending: projects.map(project => ({
                name: project.name,
                npm: project.npm,
                description: project.description,
                stars: project.stars,
                trends: project.trends,
                tags: project.tags
            }))
        });
    } catch (error) {
        console.error('Error fetching trending from Best of JS:', error);
        return c.json({ error: 'Failed to fetch trending projects' }, 500);
    }
});

// Get Best of JS tags
categoriesRoute.get('/bestofjs/tags', cacheMiddleware(), async (c) => {
    try {
        const tags = await fetchTags();
        return c.json({ tags });
    } catch (error) {
        console.error('Error fetching tags from Best of JS:', error);
        return c.json({ error: 'Failed to fetch tags' }, 500);
    }
});

// Get projects by Best of JS tag
categoriesRoute.get('/bestofjs/tags/:tag', cacheMiddleware(), async (c) => {
    try {
        const { tag } = c.req.param();
        const limit = parseInt(c.req.query('limit') || '20', 10);
        const projects = await fetchProjectsByTag(tag, limit);

        return c.json({
            tag,
            projects: projects.map(project => ({
                name: project.name,
                npm: project.npm,
                description: project.description,
                stars: project.stars,
                trends: project.trends
            }))
        });
    } catch (error) {
        console.error('Error fetching projects by tag:', error);
        return c.json({ error: 'Failed to fetch projects' }, 500);
    }
});
