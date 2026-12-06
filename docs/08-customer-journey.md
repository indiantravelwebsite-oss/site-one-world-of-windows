# Customer journey: implementation and verification

Design map: `docs/07-design-map.md`. The wall, carousel, window flight and Back return are unchanged; their checks are re-run below.

## What is built

| Route | Content |
|---|---|
| `/` | Wall and carousel, then: editorial pause; three photographed invitations (water: Ha Long Bay; open landscape: Grindelwald; lived-in: Istanbul) linking to each destination's activities; the live trip sheet (empty and populated states); the human handoff in two halves; a closing photograph whose action follows the selection. |
| `/destinations` | Every destination: 22 photographed windows in a varied grid, then an A–Z index of all 51 with activity counts. One search filters both. |
| `/destinations/[slug]` | Hero unchanged. About and facts; the activities as rows with catalogue photo, lede, full catalogue details in a disclosure, indicative starting price, and an Add toggle; a sticky trip sheet beside them from 1100 px; links onward. |
| `/experiences` | Activities grouped into eight themes read from activity names, six per theme with a link to each full theme (`?theme=`). |
| `/how-it-works` | The five steps split between visitor and planner; what adding and sending do and do not mean. |
| `/my-trip` | The selection grouped by destination in the visitor's order; Remove; Move earlier / later (Flip); withdrawn activities named with Remove; the next step and what happens after sending. |
| `/my-trip/details` | The builder: chapter rail, one question at a time, trip sheet beside (desktop) or in a "Your trip · n activities" disclosure (tablet, phone), review with Edit per answer, one Send trip enquiry button. |
| `/api/activities.json` | Read-only: selected IDs resolved to active rows, with withdrawn and unknown IDs reported. |
| `/api/enquiry` | Validates schema, origin, size, activities (server-resolved) and every answer with the builder's own rules; then answers 503 `intake_unavailable`. |

Questions, answers and their validation are typed data in `src/lib/trip-questions.ts` (`DRAFT_VERSION` 1, schema `site1.enquiry/1`). The selection (`site1.trip.v1`: activity IDs, display cache, destination order) and the draft answers (`site1.trip-draft.v1`) are stored separately on the device; with storage blocked both live in memory for the page view and the page says so.

## Data and backend state

| Part | State |
|---|---|
| Destinations | 51 rows, snapshot of travel-dreams `destinations` |
| Activities | 591 rows (589 active), snapshot of travel-dreams `activities`, read 2026-12-06 with a SELECT in the Neon console; nothing written. With `DATABASE_URL` set, the same code reads live. |
| Prices | 229 active rows have 0.00: shown as "No price listed". 40 currencies; never summed. |
| Activity photos | The catalogue's Cloudinary files (provenance unverified), resized with delivery transformations, labelled "Photos are the catalogue's own". |
| New homepage photographs | Four curated, licensed, self-hosted files already in `assets/source/PROVENANCE.md`; their intended use is recorded there. |
| Intake | Not connected. `writeEnquiry()` in `src/lib/intake.ts` returns unavailable; a valid enquiry gets 503 and the draft stays on the device. |
| Success screen | Exercised only by a test-only network interception (`tests/journey/edges.mjs` case `g_ack`). |

### Intake dependency

To receive enquiries the site needs, on a non-production Neon branch first:
1. A write role, as a server secret (for example `INTAKE_DATABASE_URL`), separate from the read-only catalogue role.
2. A table that can hold this enquiry. AtlasDore's `trip_requests` cannot without loss: `start_date` and `end_date` are NOT NULL (flexible and undecided dates have none); it holds one destination, one nationality and one visa status; there is no place for residence, children's ages, the order of places, stay notes or the visitor's note. `toTripRequest()` in `src/lib/intake.ts` maps everything that fits and returns the rest as `unmapped`, which needs a jsonb column (or a new `enquiries` table keyed by `draftId` for idempotent retries).
3. `writeEnquiry()` implemented as one transaction (enquiry row plus one row per activity in `trip_request_activities`), returning a reference only after commit. The endpoint already returns 201 only on that acknowledgement.
4. Rate limiting at the Cloudflare edge for `/api/enquiry`.

## Verification

Production build passes (`astro build`, Cloudflare adapter). All routes return 200 on `astro preview`; an unknown route returns 404.

### Journey and edge cases

`tests/journey/walk.mjs` drives every question with real activity IDs (four destinations, including the catalogue's 192-character activity name), checks inline errors, edits an answer from the review, sends, presses again while sending, and reloads. `tests/journey/edges.mjs` covers twelve cases. Runs on this Mac against the production build (Playwright 1.65.2; WebKit and Firefox are Playwright's builds):

| Check | Chrome 158 | WebKit | Firefox |
|---|---|---|---|
| Walk, 1440 × 900: 11 screens, exact dates, two children, another airline, edit from review, 503 notice, draft kept, reload returns to review | pass | pass | pass |
| Walk, 390 × 844: flexible dates, no children, own flights | pass | pass | pass |
| Second press while sending (response delayed 1.2 s): one POST, button "Sending…" and disabled | pass | pass | pass |
| One destination: the order question is skipped | pass | pass | pass |
| My Trip → details → Browser Back → Forward: same question, answer kept, My Trip offers "Continue the details" | pass | pass | pass |
| Refresh with a half-typed answer | pass | pass | pass |
| Remove an activity on My Trip: row closes, focus to the next Remove, builder lists the rest | pass | pass | pass |
| Reorder places by keyboard: order changes, focus stays on the control, move announced | pass | pass | pass |
| Storage blocked: Add still counts, My Trip says nothing is saved | pass | pass | pass |
| Network failure on Send: "Not confirmed as sent", draft kept | pass | pass | pass |
| Acknowledged write (test interception): reference shown, selection and draft cleared | pass | pass | pass |
| Reduced motion: no running animations on a question change | pass | pass | pass |
| Tab order on Contact: name, country code, number, email, note; every input has a visible label | pass | pass | pass |
| No JavaScript: activities readable, Add hidden, the dependency stated | pass | pass | pass |
| No horizontal overflow at 390 px on My Trip, a long-named destination, Experiences, Destinations | pass | pass | pass |
| A withdrawn activity (Viking Ship Museum, inactive in the catalogue) is named, blocks Continue, and can be removed | pass | pass (CI) | pass (CI) |

The same suites run in CI on every `review/**` push (`.github/workflows/browsers.yml`). Run 47680147555 (the macOS jobs ran on the second attempt after GitHub could not allocate a runner):

| CI job | Walk 1440 (four places) | Walk 390 (withdrawn activity removed, flexible dates, own flights) | Edge cases |
|---|---|---|---|
| WebKit, macOS | pass, 1 POST | pass, 1 POST | 12 of 12 |
| WebKit, Linux | pass, 1 POST | pass, 1 POST | 12 of 12 |
| Firefox, macOS | pass, 1 POST | pass, 1 POST | 12 of 12 |
| Firefox, Linux | pass, 1 POST | pass, 1 POST | 12 of 12 |
| Chromium, Linux | pass, 1 POST | pass, 1 POST | 12 of 12 |

Window flight and Back in the same run, native view transitions and forced fallback, wall, carousel and phone: all pass in WebKit and Firefox on macOS and in Chromium and Firefox on Linux. On Linux, WebKitGTK's native wall case fails as it did on the approved build (software rendering stalls of 600–700 ms; docs/06); its other five cases pass. Firefox's one logged message in the carousel cases is its scroll-linked-effect warning.

### Server checks (`/api/enquiry`, preview build)

| Request | Response |
|---|---|
| Valid enquiry | 503 `intake_unavailable` |
| Inactive activity / unknown ID | 409 `items_unavailable`, naming the item |
| Missing answers; last day before first | 422 `invalid`, errors per question |
| Client-sent price and name fields | ignored; 503 as valid |
| Old schema | 400 |
| Another origin | 403 |

### Window flight and Back, re-run

Per-frame log of the photograph (`tests/browsers/flow.mjs`), Chrome 158 headless, same session, three rounds; approved build `ccd0ff0` → this branch. Scroll and carousel offset were restored in every run, with no page errors.

| Case | Forward: click → moves, ms | Forward worst gap, ms | Back → moves, ms | Back worst gap, ms |
|---|---|---|---|---|
| Desktop | 81–130 → 65–89 | 66–100 → 67 | 60–73 → 54–67 | 50 → 33–34 |
| Phone | 39–62 → 40–45 | 17–34 → 33–34 | 59–72 → 64–68 | 50 → 33–34 |
| Carousel after a drag | 37–41 → 26–42 | 33–66 → 33–34 | 72–89 → 77–79 | 50 → 50 |
| Phone, 4× CPU | 74–114 → 68–82 | 100–150 → 100–117 | 120–152 → 142–193 | 166–183 → 133–150 |
| Desktop, 4× CPU | 157–167 → 117–127 | 133–150 → 116–117 | 153–179 → 144–178 | 183–200 → 117–167 |

Traces at 4× CPU (two rounds each): forward longest task 94–155 → 106–110 ms; Back motion start from the router's preparation event 138–162 → 158–189 ms; the wall rebuild after landing still ends at 0.96–0.98 s. The later Back start at 4× is the longer homepage document parsed and styled at the swap.

During development, the destination page's activity rows were first laid out inside the flight (935 objects, 74 ms at 4× CPU, phone forward worst gap 50 ms at 1×). While a window lands, the section below the hero now has `content-visibility: hidden`; it joins the page when the flight ends.

### Interactions

Event Timing API in Chrome 158, `tests/journey/interactions.mjs`:

| | 1440, 1× | 390, 1× | 390, 4× CPU | 1440, 4× CPU |
|---|---|---|---|---|
| Worst interaction latency | 16 ms | 72 ms | 24 ms | 32 ms |
| Add: count painted (first / later) | 43 / 8–9 ms | 20 / 6–10 ms | 92 / 17–18 ms | 102 / 14–19 ms |
| My Trip open: groups visible | 118 ms | 113 ms | 143 ms | 231 ms |
| Builder open: question visible | 123 ms | 144 ms | 221 ms | 337 ms |
| Continue / Back: next question focused (includes the 120 ms fade-out) | 165–205 ms | 161–193 ms | 179–251 ms | 177–278 ms |
| Browser Back to My Trip | 44 ms | 36 ms | 137 ms | 129 ms |

The first Add on a page runs 22 ms of script (first sheet render); the long task that follows it (73–78 ms at 4×) is paint and commit of the new thumbnails. Opening My Trip has one 51–82 ms long task (the route swap).

## Screenshots and recordings

`docs/screenshots/customer-journey/`:
- `home/home-{1440,1280,768,390}-sections.jpg`: every section after the wall, with a four-place selection; `home-*-trip-sheet-empty-and-filled.jpg`.
- `pages/pages-*.jpg`: destinations (windows and A–Z), a destination's activities with the sheet, a one-activity destination, experiences, how it works. `pages/my-trip-*-{four-destinations,empty,unavailable-activity}.jpg`.
- `builder/builder-*-empty.jpg`, `builder-*-one-destination.jpg` (undecided dates), `builder-*-four-destinations.jpg` (every screen, with errors, the review and the 503 notice).
- `recordings/journey-desktop-1440.mp4` (69 s, scaled to 1280 wide) and `recordings/journey-phone-390.mp4` (66 s): normal speed in headless Chrome; open the Türkiye window, add two activities, Back to the wall, open Japan, add one, My Trip, reorder, every question, review, Send, the honest 503 notice. Time marks in the matching `.marks.json`.
- `traces/`: frame logs, interaction timings, 4× traces (gzip) and their summaries.

## Known limitations

- No real phone; 4× CPU is Chrome's throttling. Headless video capture can stall rendering briefly, so recordings show the flow, not frame timing.
- WebKit and Firefox are Playwright builds, not Safari and Firefox releases on hardware.
- Screen readers were not run; labels, legends, error associations, focus targets and announcements were checked in the DOM.
- The success state and the planner's side cannot be seen until intake exists.
- The country code is typed (default +91); there is no country-code picker.
- Origin and passport suggestions come from fixed lists; any text is accepted.

## Open questions

- Does the business use a "7-star" hotel level, and what does it mean to them?
- Which table should enquiries go to: an extended `trip_requests`, or a new `enquiries` table on Site 1's own Neon project?
- Which contact channel should the "not sent" notice offer while intake is closed?
- Should the visitor receive a copy of the enquiry by email once intake exists?
