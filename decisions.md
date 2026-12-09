## 2026-12-06 · The brand label is a single configuration value, "Site One", used by every template
- Decided by: Claude (default), while the company name is pending
- Why: the name can be replaced in one place without touching layouts or copy
- Rejected: a styled placeholder wordmark, because it would be designed around letters that will change
- Rests on: the brief's instruction to isolate the temporary label

## 2026-12-06 · The Intent context document records the AtlasDore database schema from the repository, not from a live query
- Decided by: Claude (default)
- Why: the Neon project is on another account; the repository's Drizzle schema and the scraped data file are the only readable sources this session
- Rejected: connecting with the repository's stored credentials, because the session's permission policy refused it and the brief forbids guessing credentials
- Rests on: AtlasDore repository: db/schema.ts, data/atlasdore-destinations.json

## 2026-12-06 · The visitor's trip selection lives on the device until the enquiry is submitted
- Decided by: Claude (default)
- Why: nothing about browsing is sent before the visitor chooses to; the selection survives closed tabs; no account is needed
- Rejected: a server-side cart keyed by cookie, because it adds a write path to production before an enquiry exists
- Rests on: the ethical stance in context-site1.md

## 2026-12-06 · Starting prices from the catalogue are shown as indicative, and the agreed quote comes from the follow-up
- Decided by: Claude (default)
- Why: the catalogue stores a single starting price per activity with no date or group-size variation; presenting it as the price would mislead
- Rejected: hiding prices entirely, because visitors use them to shortlist
- Rests on: activities.price in the schema; the enquiry-then-quote journey in the brief

## 2026-12-06 · In the opened scene the windows sit left to right as Lake Lucerne, Ha Long Bay, Göreme
- Decided by: Claude (default)
- Why: with the dominant window staying on the right, each window travels its own path and none crosses another during the scroll; the earlier order sent Ha Long Bay through Göreme
- Rejected: upper, dominant, lower from left to right, because the paths crossed and the labels collided midway
- Rests on: docs/screenshots/02-home-desktop-scene-midway.jpg

## 2026-12-06 · During the scene the hero copy leaves the grid as an absolutely positioned block and fades, rather than being removed
- Decided by: Claude (default)
- Why: Flip animates the three windows between two grid layouts; the copy must keep its opening position while the grid reflows beneath it, and scrolling back must restore it
- Rejected: display none in the opened state, because the layout snapped and the copy overlapped the proposition text
- Rests on: src/scripts/hero.ts, src/styles/home.css

## 2026-12-06 · "Follow your curiosity" groups destinations by tag and highlights, not by category
- Decided by: Claude (default)
- Why: 49 of 51 destinations carry the same four categories, so categories cannot distinguish them; tags and highlights are the catalogue's own differentiating text
- Rejected: category matching, because every group filled with the first five destinations alphabetically
- Rests on: src/data/destinations.snapshot.json

## 2026-12-06 · The homepage omits "Make it yours" until real activity rows are available
- Decided by: Claude (default), pending the activities snapshot
- Why: the section must show a real activity with its catalogue price; the activities table could not be read this session, and a placeholder would be invented content
- Rejected: a sample activity written by hand, because the brief forbids generic placeholder copy in the delivered result
- Rests on: the brief; src/data/activities.snapshot.json is empty

## 2026-12-06 · The homepage opens on a wall of 22 destination windows that the scroll gathers into a two-row carousel
- Decided by: the designer's brief; geometry by Claude (default)
- Why: the three-window composition was rejected as the wrong concept; one continuous movement of the same windows is the destination feature
- Rejected: a separate six-photo featured gallery after the hero, removed as the brief requires
- Rests on: src/data/wall-layout.ts, src/components/DestinationWall.astro, src/scripts/wall.ts

## 2026-12-06 · Each wall window keeps its row: the upper eleven fill the top carousel row and the lower eleven the bottom, each in left-to-right order
- Decided by: Claude (default)
- Why: windows never change horizontal order within a row and never cross between rows, which keeps paths apart
- Rejected: pairing windows into columns by horizontal position alone, because windows from the top and bottom of the same column crossed each other's paths
- Rests on: slotOrder() in src/data/wall-layout.ts; docs/screenshots/wall/00-wall-plan-desktop.png

## 2026-12-06 · The carousel becomes draggable when the timeline reaches 0.975, and returns to its start before the windows travel back
- Decided by: Claude (default)
- Why: the last window lands by 0.97; drag must not wait for the final pixels of the pin, and the reverse path is only defined from the carousel's start position
- Rejected: enabling drag only at exactly 1, because a visitor who stops just short of the end found a finished grid that did not respond
- Rests on: src/scripts/wall.ts

## 2026-12-06 · Reduced motion swaps wall and carousel at 20% of a short pin, with a 200 ms fade and no travel
- Decided by: Claude (default)
- Why: the brief asks for an immediate, attractive layout change; a fade is not movement across the screen
- Rejected: no pin at all, because the carousel would then scroll away before it could be used
- Rests on: src/scripts/wall.ts

## 2026-12-06 · Twenty-nine destinations without a curated photograph close the carousel as a list of links
- Decided by: Claude (default)
- Why: all 51 must be reachable from the carousel; plain tiles for 29 destinations would weaken the photographic set
- Rejected: sourcing 29 more photographs now, because the brief caps the wall at about 24 and the remaining set can be curated later
- Rests on: the closing tile in src/components/DestinationWall.astro

## 2026-12-06 · Eleven photographs were added for the wall: Venice, Hamnøy, Giza, Varanasi, Milford Sound, Table Bay, Dubrovnik, Lisbon, the Alhambra, Guilin and Moraine Lake
- Decided by: Claude (default)
- Why: one window per destination requires 22 distinct destinations; these match the quiet-light set and read at thumbnail size
- Rejected: Lake Wanaka (strong purple cast), the Taj Mahal frame (saturated sky and a posed figure), Guanajuato (saturated, a hotel sign in frame); Prague, Paris and Charles Bridge are held in reserve
- Rests on: docs/assets/candidates-batch4.json, docs/assets/candidates-batch5.json, assets/source/PROVENANCE.md

## 2026-12-06 · The desktop wall is built around two anchors with tight clusters, and no two neighbouring windows share an edge
- Decided by: Claude (default), from the designer's art-direction note
- Why: the first wall read as balanced columns flanking the copy; anchors upper left and lower right, clusters about 12 px apart and offset edges break that symmetry and shape a clearing wider at the copy's upper right and lower left
- Rejected: keeping the column layout with more size variety only, because the shared edges kept reading as a grid
- Rests on: WALL_DESKTOP in src/data/wall-layout.ts; docs/screenshots/wall-v2/plan-desktop.png

## 2026-12-06 · Portrait tablets get their own wall of fourteen windows
- Decided by: the designer's brief; composition by Claude (default)
- Why: the phone wall scaled up left wide empty bands at 768 × 1024
- Rejected: the desktop wall scaled down, because windows fell below legible size
- Rests on: WALL_TABLET_TOP and WALL_TABLET_BOTTOM in src/data/wall-layout.ts

## 2026-12-06 · Window paths are planned in the browser against every other window, the copy and the heading, so none overlap at any moment
- Decided by: Claude (default)
- Why: fixed stagger timing produced visible overlaps midway; each viewport has different geometry, so the timing must be planned for the viewport in use
- Rejected: hand-tuned delays per window, because they only hold at one viewport size; alternating leaving and landing windows, because the in-view windows then had to wait and collided with each other
- Rests on: src/scripts/wall-schedule.ts; frame checks at 1920 × 1080, 1440 × 900, 1280 × 720, 768 × 1024, 820 × 1180, 390 × 844 and 360 × 740

## 2026-12-06 · Seven wall photographs were replaced for palette: Jordan, Egypt, Bali, Thailand, Singapore, Canada and Japan
- Decided by: Claude (default), from the designer's note on dark and disruptive images
- Why: each was near-black in large areas or strongly saturated; the replacements measure between 0.47 and 0.70 mean luminance, 0.15 to 0.22 saturation, and at most 16% very dark pixels
- Rejected: Lake Louise (saturated turquoise), Seville (portrait frame whose tower is lost in the landscape carousel card); the Alhambra stays at saturation 0.42 as the warmest frame in the set
- Rests on: assets/source/PROVENANCE.md

## 2026-12-06 · Opening a window is a measured photograph overlay over Astro's own navigation, not a named view transition
- Decided by: Claude (default)
- Why: the browser's shared-element interpolation scales snapshots, so a window and a hero of different proportions stretch or cross-fade; a measured overlay keeps a cover crop that changes proportion continuously, is re-measured every frame (scroll, resize) and hands over to the identical hero pixels; it survives Back, works without native view transitions, and the page is the real URL from Astro's router
- Rejected: Astro transition:name on the picture (stretched crop, abrupt subject movement); a modal that pretends to be the destination page
- Rests on: src/scripts/window-open.ts; docs/screenshots/window-open/

## 2026-12-06 · The destination hero uses the landscape files with a cover crop at every width
- Decided by: Claude (default)
- Why: the pre-cut 4:5 portrait files are cropped differently from a cover crop of the same photograph, so the hand-over at the end of the transition jumped on phones; one crop rule removes the jump
- Rejected: flying the portrait file on phones, because the wall shows the landscape file and the start of the flight would jump instead
- Rests on: src/pages/destinations/[slug].astro

## 2026-12-06 · Hover captions sit in the paper beside each window, placed per viewport by the wall script
- Decided by: Claude (default)
- Why: fixed positions either left the stage, covered the headline or covered a neighbour at some viewport; the script tries below, above, right and left, then the name alone, then a slim name tab along the visible photograph's lower edge
- Rejected: a dark gradient label on the photograph
- Rests on: placeCaptions() in src/scripts/wall.ts

## 2026-12-06 · The window transition keeps the router's view transition and flies the photograph as its own transform-only layer
- Decided by: Claude (default)
- Why: skipping the cross-fade left blank paper whenever the page arrived quickly; the photograph as its own view-transition group stays live above a cross-fade between two real compositions; transforms remove per-frame layout and paint
- Rejected: a cloned copy of the wall faded by script (duplicate images to decode), continuous per-frame retargeting (a bend and speed change at the swap), width and height animation (layout and paint every frame)
- Rests on: docs/05-window-transition-polish.md; traces in docs/screenshots/transition-polish/traces/

## 2026-12-06 · Back starts its return at the route swap, from the window's rectangle remembered at the click
- Decided by: Claude (default)
- Why: the homepage rebuild (ScrollTrigger pin, Draggable, styles) held the return 110–175 ms on desktop and 420–470 ms on a phone at 4× CPU; the rectangle is exact whenever the viewport and the restored scroll match the click
- Rejected: making the rebuild faster only (still on the critical path); starting from a guessed rectangle (lands in the wrong place after a resize)
- Rests on: docs/06-back-and-crossfade.md

## 2026-12-06 · With the wall at rest, the wall timeline is built after the photograph lands
- Decided by: Claude (default)
- Why: at rest the server-rendered wall already is the final picture; building it during the return cost a 200 ms frame at 4× CPU in the middle of the movement
- Rejected: building at idle during the flight (idle periods are short while the photograph moves)
- Rests on: docs/06-back-and-crossfade.md

## 2026-12-06 · The root cross-fade is short and sequenced per direction: 0.34 s forward, 0.26 s back
- Decided by: Claude (default)
- Why: the 0.5 s cross-fade showed the wall and the destination's title together; the destination's words now begin when the wall's fade is about three-quarters done, and on Back the wall fades in as the destination fades out
- Rejected: no cross-fade (blank paper under the photograph); words starting after the fade completes (about 0.1 s of empty paper)
- Rests on: docs/screenshots/back-and-crossfade/frames/

## 2026-12-06 · In Firefox, window flights skip the view transition
- Decided by: Claude (default)
- Why: Firefox 159 drew the live photograph inside a view transition with torn frames (macOS) and blank frames (Linux) in CI; its fallback path, measured the same way, had neither
- Rejected: keeping the cross-fade in Firefox (visible tearing); a scripted cross-fade with a cloned page (duplicate image decodes)
- Rests on: CI artifacts of the browser workflow; docs/06-back-and-crossfade.md

## 2026-12-06 · The activities snapshot is the live catalogue's 591 rows, read once from production
- Decided by: Claude (default)
- Why: real activity names, prices, currencies and descriptions shape the destination pages, My Trip and the review; a hand-made fixture would hide the 192-character names, the 229 zero prices and the two withdrawn rows the design has to handle
- Rejected: an invented development fixture, because the brief forbids invented activity rows and the real rows were readable with a SELECT
- Rests on: travel-dreams `activities` (blue-dust-49561035, branch main), read through the Neon console's SQL editor on 2026-12-06; no write was made

## 2026-12-06 · A zero or missing starting price reads "No price listed", never "Free", and prices are never added up
- Decided by: Claude (default)
- Why: the catalogue stores 0.00 for free-entry sites and for unpriced tickets alike, and a trip spans several currencies; a total would be a currency mix the planner never agreed
- Rejected: "Free entry" (the old wording), a converted total
- Rests on: 229 of 589 active activities have price 0.00; 40 currencies across the active rows

## 2026-12-06 · Catalogue activity photos are resized by Cloudinary delivery transformations and labelled as the catalogue's own
- Decided by: Claude (default)
- Why: the originals are 70–290 KB each; c_fill,g_auto,f_auto,q_auto brings a card to 30–60 KB on a phone connection
- Rejected: self-hosting copies (provenance unverified, see docs/01), hotlinking the full originals
- Rests on: docs/01-inspection-report.md; measured transfer sizes 2026-12-06

## 2026-12-06 · Stay standard offers around 3-star, around 4-star, 5-star and no preference; there is no "7-star" option
- Decided by: Claude (default), open for the business to confirm
- Why: AtlasDore stores 3, 4 and 5 Star; "7-star" is not a rating scheme, and its meaning to the business could not be checked
- Rejected: copying a "7 Star" choice; a free-text-only answer
- Rests on: AtlasDore lib/trip-builder/guardrails.ts HOTEL_PREFERENCES

## 2026-12-06 · The airline list drops Vistara and adds Etihad Airways and Singapore Airlines, with "Another airline"
- Decided by: Claude (default)
- Why: Vistara merged into Air India in November 2024; the list only offers shortcuts, any airline can be typed
- Rejected: AtlasDore's list unchanged
- Rests on: AtlasDore guardrails.ts AIRLINES

## 2026-12-06 · The builder keeps its question in the URL hash with replaceState; Browser Back leaves the builder
- Decided by: Claude (default)
- Why: Astro's router ignores history entries without its state, so a pushed entry per question would leave Forward from My Trip on the wrong page; the draft brings the visitor back to the same question
- Rejected: one history entry per question
- Rests on: node_modules/astro/dist/transitions/router.js onPopState; tests/journey/edges.mjs case b

## 2026-12-06 · The enquiry endpoint validates for real and answers 503 until intake is connected
- Decided by: Claude (default)
- Why: no write credential or safe test database exists; the endpoint checks the schema, resolves every activity, applies the builder's own rules, and only then reports intake unavailable, so the visitor's draft is kept and nothing is faked
- Rejected: storing enquiries anywhere temporary, a success screen without a durable write
- Rests on: src/lib/intake.ts; the brief

## 2026-12-06 · The AtlasDore trip_requests table needs nullable dates and a details column before it can take these enquiries
- Decided by: Claude, for the owner to accept
- Why: start_date and end_date are NOT NULL (flexible and undecided dates have none); one destination, one nationality and one visa status per row; no place for residence, children's ages, order of places or notes
- Rejected: forcing dates or dropping answers to fit the table
- Rests on: AtlasDore db/schema.ts; src/lib/intake.ts toTripRequest()

## 2026-12-06 · Experiences are grouped by the words in activity names, not by destination categories
- Decided by: Claude (default)
- Why: destination categories are near-identical across the catalogue; activity names distinguish water, viewpoints, places of worship, palaces and old towns, museums, parks, family days and city walks
- Rejected: categories, personas
- Rests on: 494 of 589 active activities match at least one theme by name

## 2026-12-06 · Back to the homepage starts 10–25 ms later at 4× CPU than on the approved build, and that is accepted
- Decided by: Claude (default), for the designer to review
- Why: the homepage now has five sections below the wall; the extra document costs that much to parse and style at the swap; the window code is unchanged
- Rejected: content-visibility on the lower homepage, because Back to a scroll position inside those sections would restore against estimated heights
- Rests on: traces in docs/screenshots/customer-journey/traces/

## 2026-12-06 · The approved-build comparison job in CI runs only on request
- Decided by: Claude (default)
- Why: it compares against the first transition polish (59a989f), which no longer informs this branch; the flow job still checks the transition in every engine on each push
- Rejected: running it on every review push
- Rests on: .github/workflows/browsers.yml

## 2026-12-08 · Below the wall, the homepage runs: step in, three moods, things to do beside the live trip, who does what, closing
- Decided by: Claude (default), for the designer's review
- Why: the previous lower page told the process three times and never let the visitor act; the new order follows the visitor (one place, a mood, choosing activities while the trip gathers, the handoff, the next step), and the trip sheet sits beside the activities it receives
- Rejected: keeping the editorial pause, the stacked invitations and the separate trip-sheet section; a homepage carousel of activities
- Rests on: docs/09-homepage-redesign.md; the review of the previous homepage in conversation on 2026-12-07

## 2026-12-08 · Seven of the eight kinds arrive from /home-kinds after load, not in the homepage document
- Decided by: Claude (default)
- Why: with all eight in the page the document grew from 70 KB to 118 KB, and Back to the homepage waited for it to be parsed and styled
- Rejected: inert templates in the page; one request per kind
- Rests on: docs/screenshots/homepage-redesign/traces; docs/09 Verification

## 2026-12-08 · The homepage's kinds ranking is kept for five minutes per server instance
- Decided by: Claude (default)
- Why: ranking 589 activities per request added 20–60 ms of server time before the homepage could be sent, and Back to the wall waited for it
- Rejected: recomputing per request; a build-time constant (it would go stale with a live catalogue)
- Rests on: time to first byte 30–74 ms before, 10–14 ms after

## 2026-12-08 · While a window returns to the wall, the sections below it are not laid out
- Decided by: Claude (default)
- Why: the return's first layout included every lower section (439 objects against 259); a return always starts from a window on the wall, so its restored scroll position is above them
- Rejected: content-visibility: auto on the lower page, which would restore other Backs against estimated heights
- Rests on: phone Back median 186 ms before the change, 120 ms after (previous homepage 112.5 ms)

## 2026-12-08 · The Petra photograph, retired from the wall for palette, leads the "Old stone" mood
- Decided by: Claude (default)
- Why: it shows exactly what Jordan's catalogue lists (the Siq walk to the Treasury); among three tall windows its red sits between Ha Long's grey-blue and Istanbul's apricot
- Rejected: Tegalalang (Bali's catalogue lists no rice-terrace activity); Giza (silhouettes too dark at this size)
- Rests on: assets/source/PROVENANCE.md; the activities snapshot

## 2026-12-08 · "On the water" no longer matches the word "island"
- Decided by: Claude (default)
- Why: it filed Illusion City on Bluewaters Island, Museum Island and five other land activities under water
- Rejected: an exception list
- Rests on: the six matches listed on 2026-12-07

## 2026-12-08 · The closing offers "Continue the details" when a draft of answers exists
- Decided by: Claude (default)
- Why: a visitor who started the details should be one press from where they stopped
- Rejected: always "Review My Trip"
- Rests on: src/scripts/draft.ts; docs/09-homepage-redesign.md

## 2026-12-09 · The other pages, the header and the footer keep the homepage's visual world and get new structures
- Decided by: the designer
- Why: the homepage is locked and shares the header and footer; one world keeps the site coherent
- Rejected: a new look for the other pages, because the homepage would sit under a header and footer that no longer match it
- Rests on: the designer's answer in the question round

## 2026-12-09 · Destination pages pin the photograph in a tall window beside the list of things to do
- Decided by: the designer, from three structures on the decision page (the sill, the pinned window, the spread)
- Why: the place stays in view while the visitor chooses; the first activities and their Add buttons sit in the first viewport
- Rejected: the sill (first Add further down on phones) and the spread (first Add below the fold)
- Rests on: .impeccable/mocks/decision/pinned.html; .impeccable/surfaces/src-pages-destinations-slug-astro.md

## 2026-12-09 · The window flight lands on the pinned window; its measurement builds the new markup off-screen
- Decided by: Claude (default)
- Why: the designer kept the landing animation and left the spot free; the measured box equals the real hero box at 1440, 1280, 1024, 768 and 390 wide
- Rejected: keeping the old full-width hero only for the flight, because the page would open on a layout the visitor then loses
- Rests on: measureHero() in src/scripts/window-open.ts; .shots/measure.mjs

## 2026-12-09 · Places without a curated photograph show up to four of their catalogue activity photos as panes of one window, labelled as the catalogue's
- Decided by: Claude (default)
- Why: 29 of 51 places have no licensed photograph; an empty paper box told the visitor nothing, and the catalogue's own images are already shown, labelled, on activity rows
- Rejected: the destinations' own image_url files, whose provenance is unrecorded; AI images, which the brief forbids for real places
- Rests on: docs/01-inspection-report.md; decisions of 2026-12-06 on catalogue photos

## 2026-12-09 · Best months are drawn as a twelve-month strip read from the catalogue's best_time text, with the text beside it
- Decided by: Claude (default)
- Why: 50 of 51 entries name month ranges; the strip lets visitors compare places and filter the index by travel month
- Rejected: hiding the strip's source text, because "Varies by region" (United States) cannot be drawn and the words are the record
- Rests on: src/lib/months.ts

## 2026-12-09 · The destinations index groups places into five regions, with Türkiye under Europe and Egypt, Morocco and Tunisia under Africa and the Middle East
- Decided by: Claude (default)
- Why: 51 places read better in regions than as one grid; region is the first question most travellers answer
- Rejected: continents (South Africa alone in Africa); grouping by the catalogue's categories, which 49 of 51 share
- Rests on: src/lib/regions.ts

## 2026-12-09 · The header keeps its 64 px height and adds a three-pixel ink rule above, a four-pane window mark, a framed current link and a My Trip window with the latest three choices
- Decided by: Claude (default)
- Why: the homepage wall and the window flight measure against the header height; the mark is independent of the temporary name
- Rejected: a styled wordmark, for the reason logged on 2026-12-06
- Rests on: src/components/Header.astro

## 2026-12-09 · The footer is ink, carries the three plain promises and every destination A to Z, and shows contact details only from BRAND.contact
- Decided by: Claude (default), pending the company's details
- Why: the designer has contact details to add; nothing is invented meanwhile
- Rejected: placeholder phone or email, which would be fabricated
- Rests on: src/config/brand.ts

## 2026-12-09 · Unknown destination slugs and unknown paths render a 404 page with a real photograph and ways back
- Decided by: Claude (default)
- Why: the old response was a blank 404
- Rejected: redirecting to /destinations, which hides that the link was wrong
- Rests on: src/pages/404.astro

## 2026-12-09 · Labels above headings were removed from the redesigned pages; the builder keeps its chapter name for screen readers only
- Decided by: Claude (default)
- Why: the header's framed link and the builder's chapter rail already say where the visitor is
- Rejected: keeping them, which repeated the heading beneath
- Rests on: src/styles/builder.css

## 2026-12-09 · The whole site takes the Nocturne palette: a midnight ground, ivory type, and brass for what is yours
- Decided by: the designer chose Nocturne from four rendered directions; values by Claude (default)
- Why: the brief asks for luxury without show; at night the photographs become the light in the room, and one metal used with a single meaning stays quiet
- Rejected: Indigo & sandstone, Bottle green & ivory and Oxblood & bone (banded light pages); an earlier round of light palettes that changed only the dark panels and read the same as before
- Rests on: /private/tmp/claude-502/s/825018991003/scratchpad/pal2/index.html (preview renders); src/styles/global.css :root

## 2026-12-09 · Brass means "yours": trip count, pressed Add, chosen frames, order numerals, best months, the Send step; plus the lintel, the footer edge, hover and focus
- Decided by: Claude (default)
- Why: one meaning makes the metal readable rather than decorative, and keeps it from spreading into a gilded look
- Rejected: brass primary buttons and brass current-page links, which gave brass two meanings and too much area
- Rests on: src/styles/journey.css, src/styles/global.css

## 2026-12-09 · Raised panels replace the inverted ink panels: the footer goes deepest, while the planner lane, the My Trip next step and the phone trip bar sit on the raised surface
- Decided by: Claude (default)
- Why: on a dark ground an inverted ivory block glares; depth by one step of midnight reads as a lit room rather than a poster
- Rejected: ivory panels, which inverted the old ink panels literally
- Rests on: src/pages/how-it-works.astro, src/pages/my-trip/index.astro, src/pages/destinations/[slug].astro

## 2026-12-09 · Colour edges added in Nocturne are painted as inset shadows, not borders
- Decided by: Claude (default)
- Why: the brief limits the change to colour; a new border would change box sizes by a pixel
- Rejected: borders on the footer, the trip bar and the next-step panel
- Rests on: the designer's instruction to touch nothing but colour

## 2026-12-09 · The site takes Monochrome with oxblood: near-white pages, black bands, oxblood for what is yours, cream only behind the homepage wall
- Decided by: the designer, choosing Monochrome with Heritage's oxblood touches and its cream for the hero only
- Why: Nocturne's midnight, brass and ivory read as a generated look; black and near-white with one heritage colour follows award-winning luxury and travel sites
- Rejected: Signal, Departures, Heritage and Linen as whole palettes; five black-ground palettes that differed only in tint; Nocturne
- Rests on: Awwwards palettes for Travel Next Level (#010101, #F1F1F1) and Badrutt's Palace Hotel (#8B3126, #FDF9F3); docs/11-palette-options.md

## 2026-12-09 · Black bands set sections apart: three moods, who does what, the planner's lane, the next step, the footer, and the trip bar on phones
- Decided by: Claude (default), as rendered in the Monochrome option
- Why: each is a set apart from the reading flow (a photo set, a diagram, the other party's role, a hand-off, the end); the pages between stay light for reading and choosing
- Rejected: black header and black working band (Signal), which put the most-used controls on black
- Rests on: docs/11-palette-options.md

## 2026-12-09 · Inside black bands oxblood is only a fill under cream type; its tint #d98a78 is the only oxblood used as text
- Decided by: Claude (default)
- Why: #8b3126 on black is 2.4:1, below AA for text and controls
- Rejected: oxblood text and lines on black
- Rests on: contrast calculation, WCAG 2.2 1.4.3 and 1.4.11

## 2026-12-09 · The window flight's photograph moves on the compositor, and window flights skip the browser's view transition
- Decided by: Claude (default), to fix the lag the designer reported
- Why: a view transition stops all drawing during the page swap (212 ms at 4x CPU); main-thread frame-by-frame movement stalled with every busy moment
- Rejected: keeping the view transition and only trimming main-thread work, which left the 57–212 ms freeze at the swap
- Rests on: docs/12-window-flight-fix.md

## 2026-12-09 · Back trusts the window remembered at the click, and re-measures only after the wall has applied its restored state
- Decided by: Claude (default)
- Why: the wall reports ready one frame before it moves tiles into the carousel; measuring then sent the photograph above the screen
- Rejected: measuring at wall:ready
- Rests on: docs/12-window-flight-fix.md

## 2026-12-09 · The brand is Vectis Travel; Vectis Travel Private Limited is the legal name, with its Mumbai office, email and two phone numbers
- Decided by: the designer gave the company details and the domain; the trading name "Vectis Travel" by Claude (default), from the company name and vectistravel.in
- Why: the temporary label "Site One" waited for the registered company
- Rejected: showing the full legal name in the header, which is a registration, not a brand
- Rests on: the designer's message of 2026-12-09; src/config/brand.ts

## 2026-12-09 · When an enquiry cannot be sent from the site, the send step offers the phone numbers and email
- Decided by: Claude (default)
- Why: online enquiries are not open yet (the endpoint answers 503); a visitor who has finished the details should still reach a person
- Rejected: a contact page of its own, which the footer and How it works already cover
- Rests on: src/scripts/builder.ts

## 2026-12-09 · The two database logins are created with SQL and connect to the direct host
- Decided by: Claude (default), after the permission check failed with console-made roles
- Why: roles made through the Neon console or API join neon_superuser, which reads and writes every table and cannot be revoked; the site's login must only be able to submit
- Rejected: the console Roles page; the connection pooler, which kept the deleted roles' identities and refused the new ones
- Rests on: the permission checks recorded in docs/13-enquiries-setup.md

## 2026-12-09 · The site's one address is www.vectistravel.in; the bare domain moves there permanently
- Decided by: Claude (default), from the canonical URL already in src/config/brand.ts
- Why: one address per page for search engines and shared links; www keeps cookies off the bare domain
- Rejected: the bare domain as the address; serving both without a redirect; a redirect in Astro middleware, which never runs for files Cloudflare serves straight from the assets
- Rests on: Cloudflare redirect rule "Bare domain to www"

## 2026-12-09 · GoDaddy keeps the mail; Cloudflare holds its records as DNS only
- Decided by: Claude (default)
- Why: the mailbox admin@vectistravel.in is GoDaddy's; proxying mail hostnames breaks mail
- Rejected: moving mail elsewhere as part of the domain switch
- Rests on: the records imported from GoDaddy on 2026-12-09

## 2026-12-09 · Enquiry sends are limited at Cloudflare's edge: 5 per 10 seconds per address
- Decided by: Claude (default)
- Why: the Worker's own rate-limit binding never refused a send in testing; the Free plan's rule allows a 10-second window only
- Rejected: relying on the binding alone
- Rests on: Security rule "Enquiry sends"; test of 2026-12-09 (429 on the 7th rapid send)

## 2026-12-09 · The workers.dev address is off
- Decided by: Claude (default), Wrangler's default once custom domains are set
- Why: a second public copy of the site would sit outside the redirect and the rate-limit rule
- Rejected: keeping it for previews
- Rests on: wrangler.jsonc

## 2026-12-09 · /admin opens with one password set as a Worker secret, not Cloudflare Access
- Decided by: the designer chose "No card: site password" on 2026-12-09
- Why: Cloudflare's Zero Trust Free plan asks for a card before it starts
- Rejected: Cloudflare Access with one-time email codes (kept in the code for later); a login per person, which needs an email service
- Rests on: src/lib/admin-session.ts; tests/unit/admin-session.test.mjs

## 2026-12-09 · The admin password must be 16 characters or more, and sign-in attempts share the enquiry rate limit
- Decided by: Claude (default)
- Why: one shared password is the only lock; length and 5 attempts per 10 seconds per address make guessing impractical
- Rejected: a shorter minimum; a lockout after failed attempts, which anyone could trigger to keep the planners out
- Rests on: Security rule "Enquiry sends and admin sign-in"
