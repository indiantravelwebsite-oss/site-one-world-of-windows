// @ts-check
import { defineConfig, envField } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  site: 'https://www.vectistravel.in',
  output: 'server',
  adapter: cloudflare({
    // Variants are generated at build time by scripts/images.mjs; no runtime image service needed.
    imageService: 'passthrough',
  }),
  compressHTML: true,
  env: {
    schema: {
      // Neon connection string for the catalogue (read-only role on a development branch).
      // When absent, the site reads the snapshot under src/data/.
      DATABASE_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: {
    build: { minify: true },
    // Temporary: the Cloudflare Quick Tunnel hostname for design review. Remove when the review ends.
    server: { allowedHosts: ['trips-keep-calm-tag.trycloudflare.com'] },
  },
});
