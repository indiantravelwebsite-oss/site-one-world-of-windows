# Site 1, "A World of Windows": a new travel-company website and its homepage

## Users
Primary user: a person planning a leisure trip abroad from India, most often from Mumbai, Delhi, Bengaluru or another metro, browsing on a phone in short sessions and on a laptop in longer ones. They are comparing destinations, want to see what a place actually looks like, and want a human to assemble and price the trip rather than booking components themselves. The existing AtlasDore trip-request form lists Indian metros first among origin cities and Indian, NRI and South Asian first among nationalities [AtlasDore repository: lib/trip-builder/guardrails.ts].

What they are trying to do: choose a destination, collect the activities they care about, and hand the list to someone who will come back with a quote. They are not trying to pay online.

Secondary user: the company's admin, who reads enquiries, phones or messages the customer, agrees a price, creates an invoice, shares its link, and later records a payment received through another channel.

Constraints they face: mobile data on the move, older Android devices, interruptions between sessions (the trip selection must survive a closed tab), and photographs that must show the real place accurately because the decision is being made on them.

## Product
A new site, built from nothing in this folder. Two travel-company sites are planned; this is the first. The company name is pending, so the brand label lives in one configuration value and nowhere else.

Journey: browse destinations and activities, add activities to My Trip, submit an enquiry. The enquiry appears in an admin panel. A human follows up, agrees a price, creates an invoice and shares its link. An admin may record a payment received elsewhere and mark the invoice complete. There is no online payment gateway at launch, no Pay button, and no copy that implies online payment exists.

Data: the destination and activity catalogue exists in a Neon Postgres database owned by the AtlasDore project. Its schema, read from the AtlasDore repository: `destinations` (id, slug, name, country, tag, tagline, description, image_url, highlights, best_time, currency, language, categories, category_blocks, personas, is_active), `activities` (id uuid, destination_id, name, description, price, currency, review_count, image_url, is_active), `trip_requests` and `trip_request_activities` [AtlasDore repository: db/schema.ts]. The live site lists 49 destinations and, for Bali, 15 activities [atlasdore.com/all-destinations, atlasdore.com/destinations/bali].

Reference, not source: the AtlasDore deployment shows the journey (destinations, add activity, trip request, how it works, invoice lookup). Its design, image files and codebase are not reused.

Hosting: Cloudflare. The AtlasDore site itself is deployed on Vercel from a Next.js 15 app [AtlasDore repository, .vercel/project.json].

## Constraints
- Production data is read only during design and development. No writes to the AtlasDore database. New tables for enquiries, invoices and payments are created on a development branch first.
- The Neon project holding the travel data and the Cloudflare account for hosting are on accounts separate from the ones this workstation is logged into. Access arrives through the browser when the owner signs in.
- Motion: GSAP with ScrollTrigger for the homepage scene, GSAP Flip only where an element genuinely moves between layouts. Every animation reversible or interruptible; navigation never waits on an animation. Normal page scrolling. No Three.js. A reduced-motion version with direct navigation and nothing essential hidden behind effects.
- Imagery: no approved library exists. Every homepage photograph is a licensed photograph of the real place it labels, downloaded into the project with its source URL, creator, licence and intended use recorded. No AI-generated landmarks presented as photographs.
- Mobile is a composed layout of its own, not the desktop windows scaled down.
- Legibility of text on every image, an excellent first visible frame, no branded preloader.

## Ethical stance
- Informative, not persuasive. No countdown timers, no "only 2 left", no fabricated activity notifications, no invented testimonials, staff photos, timelines or guarantees. Social proof appears only when it is real and verifiable.
- No payment UI of any kind until a payment flow exists and is verified end to end.
- The enquiry form collects the minimum the admin needs to call back: name, one contact channel, dates if known, the trip selection. No pre-ticked consent, no marketing opt-in by default.
- My Trip is stored on the visitor's device until they submit it; nothing about their browsing is sent to the server before that.
- Prices shown are the catalogue's starting prices and are labelled as indicative; the agreed quote comes from the human follow-up.

## Success
- A visitor can reach a destination page from the hero in one interaction, on desktop and on a phone, with and without reduced motion.
- A visitor can add a real activity to My Trip on the homepage, see the count persist across pages and across a closed tab, and submit an enquiry that the admin can see.
- The homepage's first visible frame renders a real photograph with legible text within the first second on a mid-range phone over a throttled connection, and no layout shift occurs when the rest loads.
- Every homepage photograph has a provenance record before the visual direction is called final.
- The admin flow from enquiry to shared invoice to recorded payment is verified end to end before any part of it is described as complete.

## Open questions
- Which of the two accounts' Neon projects is canonical for the travel data: the one the AtlasDore app points at, or another? The AtlasDore app's environment names `NEON_DATABASE_URL` and a separate `INDIANTRAVEL_DATABASE_URL` import source.
- Does Site 1 read the AtlasDore catalogue directly, or from a copy in its own Neon project?
- Which currency is shown to visitors: the activity's local currency as stored, or INR?
- What is the company's registered name and contact channel for the footer and the enquiry confirmation?
- Will the admin panel share the same Cloudflare project or live separately?
