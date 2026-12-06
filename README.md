# Site One (working label)

Site 1 of two travel-company websites. Astro 7 on Cloudflare Workers, reading the travel catalogue from Neon Postgres (project `travel-dreams`), GSAP for the homepage scene.

## Run

```bash
npm install
npm run dev          # http://localhost:4321, reads src/data/*.snapshot.json unless DATABASE_URL is set
npm run build        # dist/ for Cloudflare Workers
npm run deploy       # astro build && wrangler deploy (needs a wrangler login to the hosting account)
```

Set `DATABASE_URL` in `.dev.vars` (see `.dev.vars.example`) to read the live catalogue. The site never writes to that database.

## Where things are

- `src/config/brand.ts`: the temporary brand label. Replace the name here and nowhere else.
- `src/lib/catalogue.ts`: destinations and activities, from Neon or from the snapshot.
- `src/lib/images.ts`: the curated photographs per destination slug, and the hero and featured selections.
- `assets/source/`: full-resolution source photographs with `PROVENANCE.md`.
- `scripts/images.mjs`: builds `public/img/<file>/` variants and `src/data/image-manifest.json`. Run `npm run images` after adding a source photograph.
- `src/scripts/trip.ts`: My Trip, stored on the device under `site1.trip.v1`.
- `docs/`: inspection report, art-direction board, candidate lists.
- `context-site1.md`, `decisions.md`: project context and the decision log.
