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
