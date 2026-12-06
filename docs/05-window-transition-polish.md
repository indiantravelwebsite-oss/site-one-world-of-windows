# Window transition: polish of entry and Back

## Method

- Production build (`astro build` + `astro preview`, Cloudflare adapter), the previous version built from the last commit in a separate worktree, both served locally.
- Recordings are frame-exact: a recording-only script replaces the page clock, and each captured frame advances GSAP, CSS transitions and view-transition animations by exactly 1/60 s. Headless screen capture was not used for judgement: it stalls rendering for 300–450 ms at random (measured: with capture, page rAF gaps of 350 ms; without capture, none over 40 ms in 10 runs).
- The browser captures the old page for its cross-fade at an instant the recording clock does not control; in about one run in four that snapshot comes out blank in headless capture. Recordings were repeated until the frame after the click showed the wall, and real-time screenshots (no recording clock) at 90, 160 and 240 ms confirm the wall stays visible.
- Network in recordings is real-time; the slow-network case adds 1.5 s of real latency, about 0.4 s of animation time.
- Performance traces are taken without screen capture, forward then Back, at normal speed and with 4× CPU throttling (a simulation of a mid-range phone, not a device).
- Sizes: 1440 × 900 desktop, 1280 × 720 laptop, 768 × 1024 portrait tablet, 390 × 844 phone.

## Root causes (previous version)

| # | Problem seen in frames | Cause (previous `src/scripts/window-open.ts`) |
|---|---|---|
| 1 | At the click the whole wall disappears; the photo crosses blank paper for 400–450 ms before the title (Dubai, Türkiye, tablet, phone). | `main` and the footer fade to 0 in 280 ms (line 142), the router's cross-fade is skipped (line 266), and after the swap every destination text and section is hidden (lines 276–277). On a fast server the swap comes within one frame, so the blank interval starts immediately. |
| 2 | The selected window can show its photograph twice or empty for a frame. | The overlay's image is appended and the original hidden in the same call (lines 131, 137) without waiting for the copy to decode. |
| 3 | Speed changes at the route swap. | The predicted drift is killed at the swap (line 174) and a second tween starts with another ease (`power2.out`) and a network-dependent remaining duration (line 182). |
| 4 | Per-frame layout and geometry reads. | The flight writes width, height and transform and calls `getBoundingClientRect()` on the target every frame (lines 185, 255). Measured cost was small on desktop (about 1.3 ms per frame) and about 6 ms per frame at 4× throttling. |
| 5 | On Back the photo crosses "Look through. Then step in." at about 300 ms. | The whole homepage fades in after 120 ms (line 252) while the photo takes 600 ms to return. |
| 6 | Possible hero flash at landing. | `decode()` is awaited only when the hero is already complete; the load branch can remove the overlay before decode (line 195). |
| 7 | Leftover work after interruptions. | Cleanup (line 106) kills the drift only; landing and return timelines, the fallback timeout (line 290) and image waits are not owned. |
| 8 | Back stalls before the photo starts returning: 215 ms desktop, 858 ms phone at 4×. | Re-initialising the wall runs the motion planner (`wall.ts` `schedule()`) and places hover captions, each forcing layout on a freshly swapped page. |
| 9 | Tablet only: the cross-fade is aborted ("Viewport size changed"). | The homepage is 792 px wide on a 768 px tablet: the three interest columns could not shrink below their unwrapped labels, so the mobile viewport widened and the browser aborted the transition. |

## Implementation and why

- **One measured flight.** Before navigating, the destination hero is measured from its own markup built off-screen with the destination's name, country and line (`measureHero`). The flight is a single tween with one ease from the window to that rectangle. If the real hero differs, or the page scrolls or resizes, the target is blended to the new rectangle over the remaining progress, so position and speed stay continuous. Compared against continuous retargeting under a slow network: the single measured flight has no bend at the swap and needs no per-frame reads.
- **Composited movement.** The photograph is an outer box scaled to the current rectangle with an inner image counter-scaled to the cover crop at the focal point: the same arithmetic as `object-fit: cover` and `object-position`. No layout or paint per frame. Crop quality: the rasterised image is the largest rectangle of the journey, so enlargement never upsamples.
- **Ease.** `cubic-bezier(0.32, 0, 0.12, 1)`: it leaves the window at once and settles long, without overshoot. 0.8 s forward, 0.68 s back.
- **Continuous composition.** The router's own view transition is kept. The photograph has its own view-transition group (animation none), so it is drawn live above the page cross-fade. During a flight the cross-fade lasts 0.5 s; the wall steps back to 40% at the click, so it is still there as the destination's words begin at 32% of the flight. Lower content follows at 62%.
- **Handoffs.** Measured as mean pixel change between consecutive frames, the landing and the return now fall away smoothly with no spike at the handoff frame (before the dissolve there was a 0.2–0.3 grey-level bump of edge shimmer).
- The original window lifts at once; the copy is decoded (up to 150 ms) before it replaces the window. A sharper file, fetched on hover, focus or press, fades in under the same crop. The hero is decoded in every path before the copy dissolves over 0.16 s, which hides the last sub-pixel resampling difference.
- **Back.** The photograph waits on the hero until the homepage has restored scroll and carousel offset (`wall:ready`). The hero copy and carousel heading stay hidden until the photograph has cleared them; the other windows return straight away. Without a visible window the photograph fades in place.
- **Ownership.** One `Flight` owns every tween, delayed call and image wait; `abort()` cancels them and restores the current page; completion lets the page's own reveals finish.
- **Links during the cross-fade.** While a view transition runs, Chrome sends clicks to the document. A press during a flight's cross-fade ends it, and the click is handed to the link under the pointer.
- **Back cost.** The motion plan is cached per geometry for the session, hover captions are placed at idle time, and the headline is measured with the wall before any writes.
- **Tablet overflow.** The interest columns use `minmax(0, 1fr)` and their grey labels truncate; no homepage width exceeds the screen at 700, 768, 820 or 1024 px.
- **Stray scope.** The destination hero no longer carries an empty Astro transition name, which had given it its own fade.

## Performance (traces without screen capture; 1.2 s windows from the router's preparation event)

| Case | Phase | Longest task ms (before → after) | Worst rAF gap ms | Layout ms | Paint ms |
|---|---|---|---|---|---|
| Desktop | Forward | 54 → 30 | 78 → 40 | 54 → 37 | 46 → 20 |
| Desktop | Back | 215 → 68 | 225 → 83 | 91 → 47 | 33 → 30 |
| Phone | Forward | 42 → 25 | 46 → 33 | 59 → 31 | 33 → 19 |
| Phone | Back | 205 → 63 | 208 → 83 | 95 → 47 | 24 → 21 |
| Phone, 4× CPU | Forward | 279 → 95 | 304 → 128 | 289 → 103 | 144 → 52 |
| Phone, 4× CPU | Back | 858 → 242 | 879 → 267 | 473 → 160 | 93 → 48 |
| Desktop, 4× CPU | Forward | 85 → 105 | 78 → 143 | 90 → 122 | 119 → 75 |
| Desktop, 4× CPU | Back | 518 → 310 | 542 → 335 | 239 → 213 | 116 → 98 |

The remaining long task on Back is the wall's own re-initialisation (ScrollTrigger and style for the swapped page). It happens while the photograph is waiting on the hero, before its return starts. Desktop at 4× forward is slower than before: the browser now snapshots the page for the cross-fade.

## Checks run on the final build

- Forward and Back at desktop, laptop, portrait tablet and phone; from the opening wall, the settled carousel after a drag, and the slow network.
- Back with the source window off-screen, and with the hero scrolled away.
- Reduced motion: no overlay at any point.
- Cmd-click opens a new tab; Enter opens and moves focus to main; a fast double click on two windows opens only the first.
- Resize mid-flight; three forward and Back rounds; Back during the forward flight; a header link during the cross-fade; direct load of a destination URL.
- Carousel: drag never opens a destination; offsets restored; no horizontal overflow.

## Not verified

- Since checked on CI in WebKit and Firefox, native and fallback: `docs/06-back-and-crossfade.md`. At the time of this report, Safari and Firefox were not run: only Chrome is installed, and Safari automation needs an administrator setting. In browsers without view transitions, Astro's fallback has no animation for these pages, so the page swaps at once under the photograph (no cross-fade).
- No real phone; 4× CPU throttling is a simulation.

## Files

Recordings, comparison sheets and the trace summary: `docs/screenshots/transition-polish/`.
