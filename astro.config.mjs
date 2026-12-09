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
      // Vectis enquiries (db/enquiries.sql). The site's role may only call submit_enquiry().
      INTAKE_DATABASE_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      // The admin page's role: reads enquiries, updates status and notes.
      ADMIN_DATABASE_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Cloudflare Access in front of /admin: the team domain (example.cloudflareaccess.com) and the
      // application's audience tag. Without both, /admin answers 404.
      ACCESS_TEAM_DOMAIN: envField.string({ context: 'server', access: 'secret', optional: true }),
      ACCESS_AUD: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Password sign-in for /admin (/admin/login). At least 16 characters, or /admin stays closed.
      ADMIN_PASSWORD: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Local development only: lets /admin open on localhost without Cloudflare Access.
      ADMIN_LOCAL: envField.boolean({ context: 'server', access: 'secret', optional: true, default: false }),
    },
  },
  vite: {
    build: { minify: true },
    // Temporary: the Cloudflare Quick Tunnel hostname for design review. Remove when the review ends.
    server: { allowedHosts: ['seventh-connecticut-tech-tumor.trycloudflare.com'] },
  },
});
