# Window transition: Back without the wait, sequenced cross-fade

Builds compared: **v1** is commit `59a989f` (first transition polish), **v2** is this branch. The forward flight (path, ease, duration, handoffs) is unchanged.

## Where Back spent its time (v1)

Profiled in Chrome with performance marks on the homepage rebuild, phone size at 4× CPU:

| From Back | v1 |
|---|---|
| Route swap (`astro:after-swap`) | 88 ms |
| Homepage scripts start (`astro:page-load`) | 161 ms |
| Wall rebuild, start → end | 163 → 478 ms (315 ms) |
| of which: start state → timeline | 56 ms (layout 20, style 14) |
| of which: carousel (Draggable) | 62 ms (style 48) |
| of which: ScrollTrigger pin and an extra `refresh()` | 179 ms (layout 100, style 39) |
| Photograph starts its return | after the rebuild (`wall:ready`) |

On desktop at normal speed the same chain cost 67 ms of rebuild after a 30 ms swap.

## What moved off the critical path

- **The return target is known before the rebuild.** At the click, the window's rectangle, scroll position, viewport and whether the wall is at rest are stored for the session. On Back, if the viewport matches and the restored scroll is within 2 px of the click, the photograph starts its return at the route swap. Without a match (resized window, different scroll) it waits for the rebuild as before, or fades in place.
- **Wall at rest: rebuild after landing.** The server-rendered wall is already the final picture, so it is shown at the swap and the wall timeline is built when the photograph has landed (`window:returned`, with a 1.5 s fallback).
- **Carousel: exact state, corrected in flight.** The page stays hidden until the rebuild has restored scroll and carousel offset; the photograph is already moving towards the remembered card and is retargeted to the restored card over the remaining progress if they differ.
- **Cheaper rebuild.** Draggable is created at idle or on the first press on the carousel; the redundant ScrollTrigger `refresh()` is gone (the restored progress is applied directly); the hero copy is measured with the wall before any writes.
- Scroll position and carousel offset after Back matched the pre-click state in every run below (wall, carousel after a drag, phone; Chrome, WebKit, Firefox).

## Cross-fade

- The root cross-fade is shorter and runs per direction: 0.34 s forward, 0.26 s back, `cubic-bezier(0.4, 0, 0.2, 1)`.
- Forward: the destination's words begin when the wall's fade is about three-quarters done (0.16 s after the swap, or 30% of the flight if later). At no frame are the wall and the destination's title both at full strength; the paper is near-empty around the photograph for about two frames.
- Back: the destination fades out over 0.26 s while the homepage fades in from 0.12 s; the hero words stay hidden until the photograph has cleared them.
- Frame sheets, v1 top row and v2 bottom row, every third frame at 60 fps: `frames/crossfade-forward-v1-top-v2-bottom.jpg`, `frames/crossfade-back-v1-top-v2-bottom.jpg`.

## Traces, Chrome, same four cases (median of three rounds)

Taken without screen capture, forward then Back, 1.2 s windows from the router's preparation event.

| Case | Forward longest task ms | Forward worst rAF gap ms | Back longest task ms | Back worst rAF gap ms |
|---|---|---|---|---|
| Desktop 1440 × 900 | 30 → 28 | 67 → 33 | 82 → 47 | 100 → 50 |
| Phone 390 × 844 | 32 → 26 | 50 → 33 | 81 → 47 | 100 → 50 |
| Phone, 4× CPU | 136 → 114 | 183 → 133 | 382 → 214 | 417 → 217 |
| Desktop, 4× CPU | 137 → 111 | 200 → 159 | 375 → 213 | 400 → 209 |

In v2 the longest Back task is the wall rebuild, which now runs 0.9–1.0 s after Back, once the photograph has landed. During the return movement itself (about 0.18–0.9 s after Back) no frame gap exceeded 33 ms even at 4× CPU. The remaining Back pauses at 4× CPU: 133 ms at the route swap, 117 ms at the handoff to the card, 217 ms for the rebuild after landing.

## Time to first movement, Chrome at normal playback

Measured from a per-frame log of the photograph's rectangle (real time, three rounds; carousel seven rounds for v2):

| Case | Forward: click → photograph moves, ms (v1 → v2) | Back → photograph moves, ms (v1 → v2) |
|---|---|---|
| Desktop | 79–114 → 85–94 | 106–175 → 61–64 |
| Phone | 42–47 → 38–44 | 111–132 → 64–65 |
| Phone, 4× CPU | 86–445 → 88–110 | 437–469 → 168–178 |
| Desktop, 4× CPU | 149–158 → 156–231 | 416–435 → 161–250 |
| Carousel after a drag | 38–43 → 37–44 | 125–138 → 71–92 |

Forward includes the up-to-150 ms wait for the photograph's copy to decode, unchanged. One v2 desktop 4× forward run (231 ms) is the outlier; the other two match v1.

## Browsers

Run on GitHub Actions with Playwright 1.65.2 (`.github/workflows/browsers.yml`, `tests/browsers/flow.mjs`): forward to a destination and Back from the opening wall, from the carousel after a drag, and at phone size. Each case ran twice, once natively and once with `document.startViewTransition` removed before any script runs, which forces the router's fallback. A run passes when, after forward, the overlay is gone and the hero and title are fully visible; and after Back, the overlay is gone, the page and the hero words are fully visible, the window is back in place, the wall is live, and scroll and carousel offset equal their values before the click.

| Engine | Machine | View transitions | Native path | Forced fallback |
|---|---|---|---|---|
| Chromium 159 | Linux | yes | 3 of 3 pass | 3 of 3 pass |
| WebKit (Safari 27.2 engine) | macOS | yes | 3 of 3 pass | 3 of 3 pass |
| WebKit (WebKitGTK) | Linux | yes | 2 of 3 pass | 3 of 3 pass |
| Firefox 159 | macOS | yes, skipped for window flights | 3 of 3 pass | 3 of 3 pass |
| Firefox 159 | Linux | yes, skipped for window flights | 3 of 3 pass | 3 of 3 pass |

- **Fallback, all engines:** the photograph flies, lands on the hero and returns to its window; scroll and carousel offset are restored. There is no cross-fade: the page changes at the swap, the photograph crosses plain paper, and the words fade in.
- **Firefox:** with view transitions, the live photograph showed torn frames on macOS and blank frames on Linux in the first runs; the fallback path had neither. Firefox now skips the view transition for window flights only, so it behaves as the fallback above. Firefox also logs a warning that the pinned wall is a scroll-linked effect, in both paths.
- **WebKitGTK on Linux, native:** the runner's software renderer stalls 400–650 ms per frame during the view transition; the old page stays frozen and then jumps to the landed state. In the wall case the forward flight was still landing when checked 2.2 s after the click; Back then completed correctly. Safari's engine on macOS does not show this.

## Recordings

All in `docs/screenshots/back-and-crossfade/recordings/`, real time, 30 fps:

- `side-by-side-*.mp4`: the previous version on the left and this version on the right, Chromium on a CI machine, aligned on the click; desktop wall, desktop wall at 4× CPU, carousel after a drag, phone, phone at 4× CPU. Each shows forward, a pause on the destination, then Back.
- `webkit-macos-native-wall.mp4`, `webkit-macos-fallback-wall.mp4`, `firefox-macos-native-wall.mp4` (view transition skipped), `firefox-macos-fallback-wall.mp4`.
- Frame sheets of the cross-fade at 60 fps: `frames/`. Traces, frame logs and the CI results: `traces/`.

## Not verified

- No real phone; 4× CPU throttling is a simulation.
- No physical Safari or Firefox with a GPU: the WebKit and Firefox runs are Playwright's builds on CI runners (software rendering). Firefox's tearing may be specific to that rendering, but it appeared on both Linux and macOS runners, so Firefox uses the fallback path for window flights until it is checked on hardware.
- Scrolling during the return flight was not tested: the photograph keeps its remembered target and the wall is built after landing.
