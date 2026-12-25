// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Sitio de ejemplo: sin sitemap ni integraciones SEO a propósito (noindex).
// Se publica en GitHub Pages como sitio de proyecto, por eso la ruta base.
export default defineConfig({
  site: 'https://sagudelo01.github.io',
  base: '/muestra-tienda-musica',
  build: {
    // El CSS es pequeño: incrustarlo evita una petición que bloquea el primer pintado.
    inlineStylesheets: 'always',
  },
  // Fuentes servidas desde el propio sitio (solo el subconjunto latino, que cubre el español),
  // con precarga y respaldos métricos para evitar saltos de diseño al cargar.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Instrument Serif',
      cssVariable: '--font-instrument',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          {
            src: ['@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2'],
            weight: '400',
            style: 'normal',
          },
          {
            src: ['@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2'],
            weight: '400',
            style: 'italic',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Inter Tight',
      cssVariable: '--font-inter-tight',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2'],
            weight: '100 900',
            style: 'normal',
          },
        ],
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
