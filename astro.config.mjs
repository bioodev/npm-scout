// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Sitio 100 % estático: sin adaptador ni funciones de servidor.
// https://astro.build/config
export default defineConfig({
  site: 'https://npm-scout.netlify.app',
  output: 'static',
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()]
  }
});
