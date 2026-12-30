// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Si cambia el dominio, cambiar también public/robots.txt.
  site: 'https://cesarsilvacroome.ar',
  integrations: [sitemap({ filter: (url) => !/\/(panel|ingresar)\//.test(url) })],
  vite: { plugins: [tailwindcss()] },
});
