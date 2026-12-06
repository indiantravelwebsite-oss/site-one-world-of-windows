# Destination wall and carousel

## Sequence

| Scroll | Desktop (1440 × 900) | Phone (390 × 844) |
| --- | --- | --- |
| Opening | 22 windows around centred copy, cropped at the left, right and bottom edges | 10 windows, five above and five below the copy |
| Pin | 1.6 stage heights, scrub 0.9 | 1.05 stage heights, scrub 0.6 |
| 0 – 0.30 | Copy rises 36 px and fades | Copy rises 24 px and fades |
| 0.04 – 0.97 | Windows travel: far travellers leave first, the grid completes left to right; x and y use different eases, so paths bend; up to 1.8° of tilt, back to 0 before landing | Same |
| 0.84 – 0.98 | Heading, controls and names appear | Same |
| ≥ 0.975 | Carousel live: drag with inertia and column snap, arrow buttons, arrow keys, horizontal wheel, focus follows the keyboard | Swipe, buttons |
| Reverse | Carousel returns to its start in 0.45 s, then every window travels back to the wall | Same |

## Geometry

- Wall rectangles: src/data/wall-layout.ts, in reference pixels on a 1440 × 836 stage (desktop) and 390 × 780 (phone). Positions scale with width and height separately, sizes by the smaller ratio, so gaps never shrink below the reference.
- Carousel: two rows, column-major slots, card proportions between 1.12 and 1.36 on desktop and between 0.72 and 0.9 on phones, chosen to fill the height under the heading. About 5.3 columns are visible at 1440 and 2.2 on phones.
- Slot order: the upper eleven wall windows fill the top row and the lower eleven the bottom row, each left to right.

## Checks run

| Check | Desktop | Phone |
| --- | --- | --- |
| All 22 windows restored to the wall after a dragged carousel and a jump to the top | Pass | Pass |
| Fast jump past the pin and back, then partial scroll and back | Pass | Pass |
| Arrow buttons move the carousel by a page and disable at the ends | Pass | Pass |
| Drag or swipe moves the carousel without opening a link | Pass | Pass |
| Focusing slot 17 by keyboard brings it into view | Pass | Pass |
| A click or tap on a window opens its destination page | Pass | Pass |
| Horizontal page overflow | None | None |
| Images loaded for the first screen | 22 AVIF, 382 KB | 22 AVIF, 382 KB |
| Production build | Pass | |

Screenshots and recordings: docs/screenshots/wall/. The recordings were made over the public preview with real wheel input.

## Motion planning

- Every window's start, duration and path bend are planned when the page loads, for the viewport in use (src/scripts/wall-schedule.ts). Each candidate path is simulated over the whole timeline against every other window, the hero copy while it is visible and the carousel heading once it appears; the planner takes the cleanest candidate closest to a staggered rhythm.
- Windows bound for the far end of the strip leave first; windows that land in view follow while the copy fades, so the centre fills instead of emptying.
- The heading arrives as the last windows settle.
- Tilt is capped so a turned window grows by at most 5 px.
- Planning time: 21 to 157 ms, measured headlessly.

## Frame checks (201 steps of the real timeline)

| Viewport | Overlapping windows | Window over copy or heading |
| --- | --- | --- |
| 1920 × 1080 | None | None |
| 1440 × 900 | None | None |
| 1280 × 720 | None | None |
| 768 × 1024 | None | None |
| 820 × 1180 | None | None |
| 390 × 844 | None | None |
| 360 × 740 | None | None |

## Needs visual refinement

- Between about 87% and 100% of the pinned scroll only the heading fades in; the windows have landed. It reads as a settle, but the pin could be shortened by about 10%.
- In the first 5% only the copy moves; windows start gently after it.
- The Alhambra remains the warmest, most saturated frame.
- Frame rate on a mid-range phone is untested; every frame animates width and height on the moving windows.
- The planner runs on the main thread at load; on a slow phone it may take a few hundred milliseconds.
- Retired photographs still ship in public/img and add to the deployed size.
