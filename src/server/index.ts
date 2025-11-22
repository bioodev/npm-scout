import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { packagesRoute } from './routes/packages';
import { compareRoute } from './routes/compare';
import { aiRoute } from './routes/ai';
import { trendsRoute } from './routes/trends';
import { categoriesRoute } from './routes/categories';
import { retryRoute } from './routes/retry';

const app = new Hono().basePath('/api');

// Middleware
app.use('*', cors());

// Routes
app.route('/packages', packagesRoute);
app.route('/compare', compareRoute);
app.route('/ai', aiRoute);
app.route('/trends', trendsRoute);
app.route('/categories', categoriesRoute);
app.route('/retry', retryRoute);

export default app;
