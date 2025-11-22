import { Hono } from 'hono';

export const aiRoute = new Hono();

aiRoute.post('/analyze', async (c) => {
    const body = await c.req.json();

    return c.json({
        analysis: "This is a mock AI analysis. The requested packages are well maintained.",
        confidence: 0.9,
        sources: ["npm", "github"],
        tokensUsed: 100
    });
});
