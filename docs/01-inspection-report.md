# Phase A: what exists, what drives the homepage, what is unknown

## Workspace
- This folder was empty at the start of the engagement. It now holds the project context (`context-site1.md`), the decision log (`decisions.md`), this report, the asset board material under `docs/assets/`, downloaded source photographs under `assets/source/` with `PROVENANCE.md`, and an Astro scaffold.
- No CLAUDE.md, AGENTS.md or other project instructions existed.
- Tooling on the machine: Node 24.6, npm 11.5, pnpm 10.33, git 2.50, sips and cwebp for images. No ImageMagick. Wrangler runs through npx.

## Reference deployment and codebase
- The AtlasDore reference app is a separate Next.js 15 repository (package "travel-dreams"; Drizzle ORM, Neon serverless driver, GSAP). Routes: home, `/destinations`, `/destinations/[slug]`, `/activities/[id]`, `/trip` (Trip Builder Lite), `/trip/receipt/[id]`, `/admin` with login and `/admin/trips/[id]`, plus JSON API routes for destinations, activities and trip requests.
- Its cart is a localStorage list of activity ids (`components/cart/CartProvider.tsx`). Its invoice lookup component uses hard-coded mock invoices and a "Pay" flow; nothing of that is reused.
- The live site https://atlasdore.com is served from the Cloudflare Worker `atlasdore-travel` in the hosting account (static assets, compatibility date 2024-12-30, no database bindings or secrets). Its footer names Atlasdore Travel Private Limited, Mumbai.

## Neon
The travel data lives in two Neon projects in the owner's travel organisation.

| Project | Tables | Role |
|---|---|---|
| travel-dreams | destinations (51, all active), activities (591, 589 active), trip_requests, trip_request_activities | The catalogue the AtlasDore app reads. Canonical for destinations and activities. |
| indiantravel | activities, enquiries, invoices, trip_requests, trip_request_activities | The import source for activities and an older enquiry and invoice flow. No destinations table. |

Schema of the catalogue (from `db/schema.ts`, confirmed by `information_schema` on the live database):
- `destinations`: id (slug), slug, name, country, tag, tagline, description, image_url, highlights jsonb, best_time, currency, language, categories jsonb, category_blocks jsonb, personas jsonb, is_active, timestamps.
- `activities`: id uuid, destination_id (destination slug), name, description, price numeric, currency char(3), review_count, image_url, is_active, timestamps. Unique on (destination_id, name).
- `trip_requests` and `trip_request_activities`: the AtlasDore enquiry shape (origin, destination, nationality, dates, adults, kids, airline, hotel and flight class preferences, visa status, passenger name, email, phone, status enum new/contacted/quoted/closed/archived).
- `indiantravel.enquiries`: id, site_id, source_page, destination_id, activity_id, name, email, phone_country_code, phone_number, message, status, timestamps.
- `indiantravel.invoices`: id, receipt, customer fields, amount_in_paise, currency, provider, provider_invoice_id, provider_short_url, status, notes jsonb, timestamps. This is a payment-provider invoice shape and is not the model Site 1 needs.

Activity coverage per destination: 20 destinations have 15 active activities each (australia, bali, china, dubai, france, germany, greece, india, japan, london, netherlands, new-zealand, saudi-arabia, singapore, south-africa, switzerland, thailand, turkey, united-states, vietnam); 26 have 10; norway 9; jamaica 8; belize and cayman-islands 1 each with no tag. All 51 are flagged active.

Existing image URLs in the catalogue:
- All 591 activity images are on Cloudinary (`res.cloudinary.com/dv12k1zg9`). Named after the attraction they show, review counts mostly 0, prices in local currency with many "0.00" entries (free-entry places).
- 35 destination hero images point at `atlasdore.com/countries/<slug>.(jpg|webp)`; 16 point at Cloudinary. None carries a creator, licence or source record in the database or the repository. Their provenance is unverified, so they are not used on the Site 1 homepage. They may still serve on catalogue and activity pages as the data's own images, labelled as such, until replaced.
- The AtlasDore repository's local stills under `public/images/destinations` (2400px, "downloaded from Unsplash" per a code comment) have no per-file source record and are not reused.

## Cloudflare
- Hosting is the owner's Cloudflare account, on the Free plan. The AtlasDore site runs there as a Worker with static assets; Site 1 will be its own Worker.
- Deploying Site 1 needs a `wrangler login` to the hosting account or a scoped API token for it.

## What drives the homepage from real data
- Hero and featured destinations: rows from `destinations` chosen by slug; their names, taglines, countries and activity counts come from the database; their photographs come from the curated, provenance-recorded set in `assets/source/`.
- Follow your curiosity: the `categories` jsonb on destinations and the activity names in `activities` give real interests (for example Beach, Culture, Mountains, Food) that resolve to real activities.
- Make it yours: a real activity row (name, price, currency, image) from one of the featured destinations.
- My Trip: activity ids from `activities`, stored on the device, submitted as an enquiry with the trip selection.

## Unknown or pending
- Whether Site 1 should read the travel-dreams catalogue directly or from a copy under its own Neon project. Reading directly is the working assumption for development, on a child branch so nothing touches production.
- A credential for Site 1 to reach Neon at runtime: a read-only role on a development branch of travel-dreams has to be created by the owner, or the owner creates the branch and shares a connection string.
- Deployment credential for the hosting Cloudflare account.
- The company name, legal entity and contact channel.
- Currency display for visitors.
