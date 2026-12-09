# Window flight: smooth in both directions, and Back returns to its tile

## What was wrong

- **Return to the wrong place.** After opening a destination from the carousel, Back flew the photograph to y −1288, above the screen, not to the tile at y 212. On Back the homepage reports itself ready (wall:ready) one frame before it applies the restored carousel state; the flight re-measured the tile in that frame and retargeted to the tile's wall-layout position. Present before the recent redesigns (same result on review/homepage-redesign, 9471de4).
- **No return on phones after scrolling.** A hero scrolled out of view ended the flight before it began; Back showed the homepage with no movement.
- **Lag.** The photograph was moved by JavaScript on the main thread every frame, and the browser's view transition stops all drawing while the page is swapped and snapshotted. Every busy moment (the swap, a forced layout of the new page by the flight itself, the homepage rebuild) showed as a stall.

## What changed

All in `src/scripts/window-open.ts`.

- The photograph's path is computed once from the flight's ease and given to the compositor as keyframes (Web Animations, 48 samples). A retarget rebuilds the remaining keyframes from the current point, blending to the new target.
- Window flights skip the view transition for their one navigation; the flight cross-fades the page itself (outgoing page to paper in 180 ms forward, 160 ms back; incoming words and details fade in on the compositor, same timing as before). Other navigations keep the view transition.
- No layout is read inside the swap: the hero and the held words are measured after the first layout.
- Back trusts the rectangle remembered at the click when viewport and restored scroll match; otherwise it measures the tile after the wall has applied its state.
- A hero scrolled up out of view returns from the top edge of the screen.

## Measured

Chrome trace, frames drawn on screen in the first second after the click and after Back (worst gaps, ms).

| Case | Before | After |
|---|---|---|
| Desktop, forward, normal speed | 63, 28 | 32, 20 |
| Desktop, Back, normal speed | 45, 43, 30 | 33, 27 |
| Desktop, forward, 4× CPU | 198 | 31 |
| Desktop, Back, 4× CPU | 238, 96, 71 (24 frames drawn) | 21 (60 frames drawn) |
| Phone, forward, 4× CPU | — | 27 |
| Phone, Back, 4× CPU | — | 27 |

Return landing, per-frame log, Chromium and WebKit: desktop at rest, desktop after scrolling the destination, desktop from the carousel, phone at rest, phone after scrolling the destination. Every return ends on its tile's rectangle, with no reversal.

Time to first movement, Chromium: forward 56–92 ms; Back 47–55 ms (111 ms after a carousel entry, which waits for the restored scroll).

Flight checks (tests/browsers/flow.mjs, wall, carousel, phone), homepage suite 8/8 and edge cases 12/12 pass in Chromium, WebKit and Firefox. Interrupting a flight (another link, or Back mid-flight) leaves the right page fully visible with no overlay.
