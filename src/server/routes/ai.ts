import { Hono } from 'hono';

export const aiRoute = new Hono();

/**
 * Análisis con IA: todavía no hay proveedor integrado.
 *
 * Cuando se integre, la clave del proveedor debe leerse SOLO aquí, en el servidor
 * (process.env, sin prefijo PUBLIC_), y `enabled` debe depender de que exista.
 * Mientras tanto la función queda desactivada y la interfaz oculta el panel.
 */
const AI_ENABLED = false;

aiRoute.get('/status', (c) => c.json({ enabled: AI_ENABLED }));

aiRoute.post('/analyze', (c) =>
    c.json({ error: 'AI insights are disabled', enabled: AI_ENABLED }, 501)
);
