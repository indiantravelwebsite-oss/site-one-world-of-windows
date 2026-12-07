# Homepage below the wall: redesign

The wall and its carousel ("Look through. Then step in.") are fixed. The page below follows the visitor's own order: look closer at one place, find a mood, choose things to do while the trip gathers beside them, see who does what next, and leave with the right next step.

| # | Section | Job | Desktop (≥1100) | Tablet (700–1099) | Phone (<700) |
|---|---|---|---|---|---|
| 1 | Step in | Show the move from a view to the things one can do there, once. | "The view is only the beginning." set large on the paper; a window below opens with the scroll from a framed picture to the full width of the screen (Grindelwald). Beneath it: the place, the photographer, and three activities the catalogue lists there, each a link, with the count. | Same, window opens to the full width. | Same, window opens from a narrower frame to the full width; activities as a list. |
| 2 | Three moods | Let someone who knows the feeling before the place choose a door. | Three tall windows side by side: Still water (Ha Long Bay), Old stone (Petra), City life (Istanbul). The window under the pointer or focus widens and shows its caption and link; the others narrow. | Three side by side, captions always shown, no widening. | Stacked, each 4:3, caption beneath. |
| 3 | Things to do, and your trip | Let the visitor act on the homepage: choose a kind of activity, add real activities, and see the trip gather beside them. | Three columns: the eight kinds as a typographic index with counts; three real activities of the chosen kind (photo, place, name, indicative price, Add); the live trip sheet, sticky. | Kinds as a row of tabs; activities; the sheet below. | Kinds as a scrolling row of tabs; activities; a compact sheet below with Review My Trip. |
| 4 | Who does what | State the handoff exactly: what the visitor does, where it passes to a person, what the person does, and what never happens here. | Two lanes, "You" and "A planner", with steps placed in their lane along one line; the line crosses lanes at Send. Under it, four plain facts. | Same. | One column; each step labelled with its lane. |
| 5 | Closing | End on a quiet photograph and the right next step for this visitor. | Dunes at dusk beside the words. With a selection: its count, Review My Trip. Without: Explore destinations, or browse by experience. | Same, stacked. | Same, stacked. |

## Section 3 data

- Kinds and counts: `THEMES` in `src/lib/activity.ts`, matched against active activity names (589 rows).
- Three activities per kind: from three different destinations, preferring destinations with a curated photograph, names of 70 characters or fewer, then alphabetical by destination. The same three every time for the same catalogue.
- Only the first kind is in the page. The other seven come from `/home-kinds` (one partial, about 38 KB) when the page is idle or the tabs are first touched; until then a chosen tab is marked at once and the current rows stay, dimmed, with `aria-busy`. If the partial cannot be fetched, the tab opens `/experiences?theme=…`. Without JavaScript every kind is that link.
- The ranking is computed once per server instance and kept for five minutes.
- Prices: "From … indicative", or "No price listed".

## Interaction and states

- Kinds are tabs (arrow keys move, Home and End jump, Enter or Space is not needed: focus selects). The chosen tab is underlined and in ink; its count stays visible.
- Add works as everywhere on the site: the header count changes in the same frame, the button reads "In My Trip" with a check, and the row is inserted into the sheet beside it.
- The sheet: empty state names what it will hold; filled state lists activities grouped by place with Review My Trip.
- Closing action: Review My Trip with "3 activities in 2 places" when the selection has items; Continue the details instead when a draft of answers exists; Explore destinations when the selection is empty.

## Motion

| Moment | Trigger | Animation | Reduced motion / unsupported |
|---|---|---|---|
| Window opens (section 1) | Scrolling through the section | CSS scroll-driven: the window scales from 0.62 to 1 between entering the screen and a third of the way through it; its matte fades out over the last fifth. Transform only, no script. | Full width from the start. Firefox without scroll-driven animations: same. |
| A mood widens (section 2) | Pointer over or focus within a window | Column share from 1 to 1.9, 420 ms ease-out; caption fades in after 120 ms. | Captions always shown, no widening. |
| Kind changes (section 3) | Tab chosen | Outgoing rows fade 100 ms; incoming rows fade and rise 6 px, 220 ms, 40 ms apart. | Swap at once. |
| Add (section 3) | Press | Sheet row opens in place, 240 ms; header count pulse. | Instant. |
| Lane line (section 4) | The diagram enters the screen | The line appears stretch by stretch from the first step to the last, 260 ms each, 110 ms apart, once. | Line present. |
| Words and photographs | First entry into the screen | Fade and 14 px rise, 520 ms, once; anything already on screen at load is shown at once. | Present. |

Nothing below the wall runs while a window flight or return is in progress, and nothing reads layout on scroll. While a window returns to the wall, the five sections below it are not laid out (`content-visibility: hidden`); they join the page when the photograph has landed.

## Performance budget

- Back to the homepage (4× CPU, Chrome): Back motion starts no more than 30 ms later than on `review/customer-journey`.
- No long task over 50 ms from choosing a kind or pressing Add, at 1× CPU.
- Below-the-wall images: lazy, responsive, at most one above 200 KB on a phone.

## Open questions

- Should "Old stone" lead to Jordan alone, or to the palaces, forts and old towns kind across all places?

## Verification

Production build, `astro preview`, against `review/customer-journey` (`7a0849e`) served beside it.

| Check | Result |
|---|---|
| Homepage document | 79 KB, 661 elements (previous homepage 70 KB, 553). `/home-kinds` 38 KB, fetched after load. |
| Server time to first byte, homepage | 10–14 ms (previous 10–27 ms) |
| Back to the wall, normal speed, three rounds: wall / carousel / phone | 56–75 / 75–82 / 52–66 ms to first movement (previous 51–71 / 66–77 / 53–65); scroll and carousel offset restored in every run |
| Back to the wall, phone, 4× CPU, four interleaved rounds (median) | 120 ms (previous 112.5 ms) |
| Kind by click / by arrow key / Add, 1× CPU, 1440 and 390 | worst interaction 64–80 / 16–24 / 40 ms; no long task |
| The same, 4× CPU | 96–120 / 24–32 / 112–144 ms; one long task each for click (62–67 ms) and first Add (98–117 ms) |

`tests/journey/home.mjs`, in Chrome 158 and Playwright's WebKit and Firefox on macOS: 8 of 8 in each.

| Case | Checks |
|---|---|
| Kinds as tabs | `tablist`; arrow keys move and select; one tab in the tab order; the panel's label and rows follow; End jumps to the last kind |
| Add from the homepage | header count, pressed state, the row in the sheet beside, the closing action changes; removing reverses all of it |
| Closing with a draft | "Continue the details", and the state line says details are started |
| Back into the lower page | Back from a destination opened from the moods returns within 2 px of the same scroll position |
| Reduced motion | the window is full width at once, nothing waits to be revealed, the lane line is present |
| No JavaScript | the eight kinds are links to Experiences; the first kind's activities are readable; Add is hidden |
| Overflow | none at 1440, 1280, 768 and 390; three moods at each |
| Slow network | choosing a kind before `/home-kinds` arrives keeps the current rows with `aria-busy`, then swaps |

The journey suites (`walk.mjs`, `edges.mjs`) still pass; the window flight and Back checks (`tests/browsers/flow.mjs`) pass in all three cases.

Screenshots: `docs/screenshots/homepage-redesign/sections/` (every section at 1440, 1280, 768 and 390 with a four-place selection; the empty trip and closing; the moods widened; the kinds with keyboard focus; the lanes). Recordings at normal speed: `docs/screenshots/homepage-redesign/recordings/homepage-desktop-1440.mp4` (scaled to 1280 wide) and `homepage-phone-390.mp4`.
