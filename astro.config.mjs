// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { FEATURES } from './src/config/site.ts';

// https://astro.build/config
export default defineConfig({
  // Indirizzo pubblico (GitHub Pages). Con un dominio tuo: cambialo qui e in src/config/site.ts
  site: 'https://giuseppebifulco.github.io',
  vite: {
    plugins: [tailwindcss()]
  },

  // Le pagine disattivate (es. /coaching) non finiscono nella sitemap.
  integrations: [sitemap({ filter: (page) => FEATURES.coaching || !page.includes('/coaching') })]
});