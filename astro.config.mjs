// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

import node from '@astrojs/node';
import netlify from '@astrojs/netlify';

// Netlify define NETLIFY=true durante sus builds: ahí se usan funciones SSR de Netlify.
// En local (o con DEPLOY_TARGET=node) se genera un servidor Node standalone.
const useNetlify = process.env.NETLIFY === 'true' || process.env.DEPLOY_TARGET === 'netlify';

// https://astro.build/config
export default defineConfig({
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()]
  },

  adapter: useNetlify ? netlify() : node({ mode: 'standalone' })
});
