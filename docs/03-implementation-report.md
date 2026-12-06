# Site One: homepage prototype and journey foundations

## What is built

| Route | State |
| --- | --- |
| `/` | Homepage in the required order: scene, proposition, six featured windows, interests, the human part, closing invitation, footer. "Make it yours" renders only when an activity row exists; see Blocked. |
| `/destinations` | Full index of 51 destinations, searchable by name, country, tag, and highlight text; `?q=` is honoured. |
| `/destinations/<slug>` | Facts, highlights, activities with Add to My Trip. The curated hero photograph carries from the homepage window by view transition. |
| `/experiences` | Interests resolved to destinations. |
| `/how-it-works` | Enquiry, follow-up, agreed quote, invoice link. No payment on the site. |
| `/my-trip` | Selection kept on the device, remove, enquiry form. |
| `POST /api/enquiry` | Returns 503 with a plain message. No write credential exists yet. |
| `GET /api/activities.json?ids=` | Activity rows for the selection, ids validated as UUIDs. |

Production build for Cloudflare Workers succeeds (`npm run build`). Client assets 52 MB, almost all image variants.

## Stack

- Astro 7 in server mode on the Cloudflare adapter, ClientRouter for view transitions.
- Neon serverless driver, read only, when `DATABASE_URL` is set; otherwise the JSON snapshots under `src/data/`.
- GSAP 3 with ScrollTrigger and Flip for the scene; a short Flip-style ghost tween for add-to-trip.
- Fraunces and Instrument Sans, self-hosted.
- sharp pipeline: AVIF, WebP, JPEG at five landscape widths and three portrait widths, with focal points and a blurred placeholder.

## The scene

- Opening composition: copy left, two supporting windows centre, dominant window right, filling the viewport under the header.
- Scroll pins the scene for 110% of the viewport and scrubs one timeline: the three windows Flip into a single row (Lucerne, Ha Long Bay, Göreme) while the copy fades out and the proposition fades in. No window crosses another.
- Scrolling back reverses it at the same pace. Every window stays a live link throughout; focus order is header, hero copy, the three windows, then the page.
- Pointer: fine pointers get a small parallax inside each window. Touch gets none.
- Reduced motion: no pin, no scrub, no parallax; the opening composition, then the proposition as a normal block.
- Narrow screens: a composed stack, dominant window 4:5 full width, the two supporting windows side by side, no pin.
- Header: compact on phones with a Menu disclosure; My Trip and its count stay visible everywhere.

## Checks run

| Check | Result |
| --- | --- |
| Desktop 1440×900, scroll 0 / 500 / 1000 | Composition, midway and opened states as intended (screenshots 01 to 03) |
| Reduced motion | Static composition, proposition in flow (04) |
| Mobile 390×844, scroll 0 / 900 | Stack, compact header, no overflow (09, 10) |
| Destination page, desktop and mobile | Hero fills its frame, 21:9 and 4:5 (11, 12) |
| Keyboard | 22 tab stops in reading order, visible focus on every one |
| Console errors on load | None on any route captured |
| Production build | Passes |

Not yet checked: the view transition on a real click (the names match on both pages, the carry itself was not recorded), a low-powered Android device, screen reader announcement of the add-to-trip change.

## Blocked

- Activities: `src/data/activities.snapshot.json` is still the empty placeholder. The travel-dreams project is on another Neon account and the browser session that reaches it stopped responding this session. Without rows, "Make it yours" does not render, destination pages list no activities, and My Trip cannot be exercised end to end. The query to run and the transfer route are in the open questions below.
- Enquiry storage: the site has no write path. A development branch or a dedicated role on the catalogue project is needed before enquiries can be stored; production data stays untouched until then.
- Hosting: local wrangler is signed in to a different account than the hosting account. Deploy waits for a login or an API token for that account.

## Open questions

- Which window is dominant: Göreme now; Meteora and Phang Nga Bay were the alternatives.
- Jordan and Morocco are photographed and provenance-recorded but not on the homepage. Should either replace Singapore in the featured six?
- Prices show in Indian number formatting with the catalogue currency. Is that the audience?
- Company name and legal entity for the footer and the enquiry form.
- Should the site read the catalogue project directly or a copy of it?
- Activities transfer: run `select json_agg(a order by a.destination_id, a.name)::text from (select id, destination_id, name, left(description, 600) as description, price, currency, review_count, image_url, is_active from activities) a;` in the travel-dreams SQL editor, save the result as `src/data/activities.snapshot.json`.

## Where things are

- Screenshots: `docs/screenshots/`
- Provenance of every photograph: `assets/source/PROVENANCE.md`
- Art direction: `docs/02-art-direction-board.md`
- Inspection: `docs/01-inspection-report.md`
- Decisions: `decisions.md`
