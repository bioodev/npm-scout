import type { APIRoute } from 'astro';
import app from '../../server';

export const prerender = false;

export const GET: APIRoute = ({ request }) => {
    return app.fetch(request);
};

export const POST: APIRoute = ({ request }) => {
    return app.fetch(request);
};

export const PUT: APIRoute = ({ request }) => {
    return app.fetch(request);
};

export const DELETE: APIRoute = ({ request }) => {
    return app.fetch(request);
};

export const PATCH: APIRoute = ({ request }) => {
    return app.fetch(request);
};
