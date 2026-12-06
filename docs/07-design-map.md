# Customer journey: design map

The approved wall, carousel, window flight and Back return are fixed points. Everything below is placed around them and does not alter their markup hooks (`[data-wall]`, `[data-window-link]`, `.dest-hero` with its first `.wrap` and `[data-hero-pic]`, `main > article > section` on destination pages, `main` and `.site-footer` on the homepage).

## 1. Homepage sequence

| # | Section | Purpose | Composition |
|---|---|---|---|
| 0 | Wall → carousel (approved) | Glimpses of real places; one press opens one. | Unchanged. |
| 1 | Editorial pause, "The view is only the beginning." | Slows the page after the carousel; says in three lines what the site does: a place leads to real activities, chosen activities form My Trip on this device, a planner replies after an enquiry. | Type only. Headline across eight of twelve columns, set large and loose; the three lines in a narrow column offset right and lower; the catalogue's real counts (destinations, activities) as a quiet footnote. No grid of benefits. |
| 2 | Follow a feeling | Three ways in for someone who knows the mood before the place: water, open landscape, lived-in places. Each is one real destination, one photograph not used on the wall, a caption naming activities the catalogue actually lists, and a link to that destination's activities. | One editorial run down the page, each invitation drawn differently: a tall Ha Long Bay photograph at the left with its caption low on the right; a full-width Grindelwald band with a short caption under its left edge; Istanbul smaller at the right, its words leading at the left. Phone: full-bleed, 4:5, 16:9 and 4:5 crops at the focal point, captions under each. |
| 3 | Your trip takes shape | Introduces the working trip sheet as the visitor's own selection, live. | Words at the left; the sheet at the right. Empty: the sheet's ruled structure (activities by place, then the details a planner will need) with one sentence and Explore destinations; no sample activity. Populated: real activities grouped by destination, count, Review My Trip. Rendered from the device's selection on every page load, so a change elsewhere is correct on return. |
| 4 | The human handoff | One honest account of what happens: you choose activities, add trip details, send the enquiry; a person follows up and agrees a plan and price with you; they may share an invoice link. No payment on this site. | A single sentence-length sequence split into two halves, "Your part" and "The planner's part", joined by one rule. Five clauses, not five cards. |
| 5 | Closing invitation | A quiet finish whose action reflects state. | Wide dunes photograph with words beside it; primary action Review My Trip when the selection has items, Explore destinations otherwise. The footer follows on the same paper. |

## 2. My Trip and the builder

**My Trip** (`/my-trip`): the selection, grouped by destination in the visitor's order.
- Desktop (≥1100 px): selection in the left eight columns; a narrow right column with the next step (Plan the details), what happens next, Continue browsing.
- Tablet (700–1099 px): one column; the next-step panel above the list as a band.
- Phone: one column; count and Plan the details at the top, the list, then the next step again at the end. No sticky bar.
- Each destination group: name, country, its activities (catalogue photo, name, indicative starting price or "No price listed", Remove). With two or more destinations: Move earlier / Move later buttons on each group (keyboard and touch), a Flip animation for the move, focus kept on the moved control.

**Builder** (`/my-trip/details`):
- Desktop: progress rail of chapters at the top of the reading column; the active question in a 36–40 rem column; the working trip sheet in a sticky 22 rem column to its right with the selected photographs, activities and every answer given so far.
- Tablet: one column; the trip sheet as a disclosure under the progress rail.
- Phone: the question first; the sheet in a disclosure labelled "Your trip · 3 activities" above it, closed by default. Back and Continue sit in the flow below the question, never fixed, so the keyboard never covers inputs.

## 3. Question tree

Chapters show as done (with a one-line summary and Edit), current, or upcoming. The number of screens depends on answers, so no "Step n of N" is shown.

1. **Your selection**
   - `selection`: activity IDs from My Trip, resolved against active catalogue rows. Destinations come from those rows and are never asked. A missing or inactive activity is named with Remove from My Trip and Browse again; Continue is disabled until it is removed. Empty selection: the builder explains that it starts from chosen activities and links to destinations.
   - `route` (only with two or more destinations): "One trip in this order" (with Move earlier / later), "One trip, order not decided", "Separate trips"; optional note.
2. **The outline**
   - `origin`: "Where would you travel from?" Text input with a suggestion list (Indian metros first, then common departure cities); any text accepted. Required.
   - `dates`: Exact dates (start and end, native date inputs that accept typing; start not in the past, end on or after start), Flexible ("Roughly when?" free text, e.g. "late October, about ten days"), Not decided. Required choice.
   - `travellers`: Adults (1–20, at least one) and children (0–10) as steppers with labelled buttons and a typed value; with children, an optional "Ages, if you know them".
3. **Travel details**
   - `passport`: "Which passport will you travel on?" Country text input with suggestions, or "Travellers hold different passports" with a note. Then "Do you live in that country?" Yes / No → "Where do you live now?" Asked only once a passport is given.
   - `visa`: one fieldset per destination: "I already have one", "I'll need one", "Not needed for my passport", "Not sure". The intro states it is not visa advice.
   - `flights`: "Should the planner look at flights?" Yes / No, I'll arrange them / Not sure yet. With Yes or Not sure: preferred airline (No preference, IndiGo, Air India, Emirates, Qatar Airways, Etihad Airways, Singapore Airlines, Another airline → text) and cabin (Economy, Premium Economy, Business, First, No preference).
   - `stay`: "What standard of stay suits you?" Comfortable (around 3-star), Upper mid-range (around 4-star), Luxury (5-star), No preference; optional note.
4. **Contact**
   - `contact`: full name; phone with an explicit country code (default +91, editable) and number; email; optional "Anything else we should know?". All but the note required.
5. **Review**
   - `review`: activities by destination, then every answer in readable groups with Edit. Skipped preferences read "No preference" or "Not decided"; a missing required answer reads "Needs an answer" and blocks sending. Indicative prices are labelled and never added up. One button, "Send trip enquiry", with what happens next beside it.

**Multi-destination behaviour**: destinations are listed in the visitor's order everywhere; the route question appears only with two or more; visa is asked per destination; the review and the payload keep the order and the route answer.

## 4. Motion

| Moment | Trigger | Animation | End state | Reduced motion |
|---|---|---|---|---|
| Wall, carousel, window flight, Back | Approved | Unchanged | Unchanged | Unchanged |
| Lower homepage reveal | Section head or photograph first enters the viewport (IntersectionObserver, once) | Words: opacity 0→1, 14 px rise, 520 ms. Photographs: clip inset 7% → 0 and opacity, 520–900 ms | Static | None; content present from the start. Anything already in view at load (Back restoring scroll) is shown at once |
| Add activity | Press Add | Header count changes in the same frame; the count pill scales 1→1.18→1 (260 ms); the activity's button changes to "In My Trip" with a check. In an on-page trip sheet the new row opens in place (grid rows 0fr→1fr, opacity) 240 ms | Row present | Count and row change without animation |
| Remove activity | Press Remove | Row closes in place 200 ms, then is removed | Row gone; focus to the next row's control, or the group heading | Instant |
| Reorder destinations | Move earlier / later | GSAP Flip of the groups, 280 ms, power2.inOut | New order | Instant; order announced |
| Question change | Continue / Back / Edit | Outgoing: opacity →0, 4 px up, 120 ms. Incoming: opacity 0→1, 6 px rise, 200 ms. Focus to the new question's heading | Question readable | Instant swap, same focus |
| Chapter change | First question of a new chapter | Chapter label 10 px rise + fade, 260 ms; the rail's rule and marker fill for the new chapter (260 ms colour) | New chapter marked | Instant |
| Answer recorded | Continue with a valid answer | The sheet line appears in place (opacity, 4 px) 200 ms; a changed answer flashes a paper tint 600 ms | Line shows the answer | Instant text change |
| Selected option | Press an option | Border and check change, 120 ms | Selected style | Instant |
| Review | Arrive at review | Same as a question change; nothing sequenced | All groups present | Instant |
| Sending | Press Send trip enquiry | Button label to "Sending…", disabled; no progress animation | Server response decides | Same |

Rules: transform and opacity only; no per-frame layout reads; `will-change` only during an animation; every listener, observer and timeline is created on `astro:page-load` and removed on `astro:before-swap`; nothing on the lower homepage runs while a window flight or return is in progress (`html[data-window-flight]`).

## 5. Data

| Feature | Source today |
|---|---|
| Destinations (51), tags, highlights, best time | Real: Neon `destinations`, via the read-only snapshot taken 2026-12-06 |
| Activities (591 rows, 589 active), starting prices, currencies, descriptions | Real: Neon `activities`, read-only snapshot taken 2026-12-06 through the console's SQL editor; with `DATABASE_URL` set, live |
| Activity images | The catalogue's own Cloudinary files, unverified provenance, shown labelled "Catalogue photo", resized by Cloudinary |
| Destination and homepage photographs | Curated, licensed, self-hosted (`assets/source/PROVENANCE.md`) |
| My Trip selection and builder draft | The visitor's device (localStorage; in-memory with a notice when unavailable) |
| Server validation of a submission | Real code path: schema, required answers, activity IDs resolved against active catalogue rows, client names and prices ignored |
| Intake write | Unavailable. No write credential or safe test database exists; the endpoint answers 503 "intake unavailable" after validation, and the draft is kept |
| Successful submission screen | Reviewed only with a test-only network interception in the Playwright harness; never in the shipped code |
| Missing / inactive activity | Reviewed with a real inactive row from the snapshot and an unknown ID placed in test storage |
