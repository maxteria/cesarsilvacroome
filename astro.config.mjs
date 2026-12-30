// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Al definir el dominio, cambiar esta línea y la de public/robots.txt.
  site: 'https://cesarsilvacroome.cesarsilvacroome.workers.dev',
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
});
