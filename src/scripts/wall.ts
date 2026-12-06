/**
 * Destination wall -> carousel.
 *
 * Geometry: the wall rectangles come from CSS (measured here once per layout). Carousel rectangles
 * are computed: two rows, column-major slots, sized to the stage. Every window tweens from its wall
 * rectangle to its carousel rectangle on one scrubbed timeline, so scrolling back restores the wall.
 *
 * Handoff: the stage is pinned for the length of the timeline. While the timeline is below 1 the
 * carousel is inert and its track sits at x = 0. When the timeline reaches 1, the pin releases,
 * the page scrolls on normally, and the track becomes draggable (Draggable + inertia), steppable
 * with the buttons and arrow keys, and follows keyboard focus. Scrolling back into the pin first
 * returns the track to x = 0, then the windows travel back to the wall.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import { schedule, phases } from './wall-schedule';

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);
ScrollTrigger.config({ ignoreMobileResize: true });

type Box = { x: number; y: number; w: number; h: number };

const PHONE_QUERY = '(max-width: 599px)';
const TABLET_QUERY = '(min-width: 600px) and (max-aspect-ratio: 4/5)';

let ctx: gsap.Context | null = null;
let drag: Draggable | null = null;
let cleanup: Array<() => void> = [];
let lastSize = { w: 0, h: 0 };
let resizeTimer = 0;
/** How the current page was reached through the client router; 'traverse' means Back or Forward. */
let arrivedBy: string | undefined;
const SAVED_X = 'site1.wall.x';

/**
 * Places each window's hover caption in the paper beside it: below, above, right or left, at
 * whichever spot keeps it on the stage and clear of every other window and the hero copy, with a
 * paper tab along the photograph's lower edge as the last resort.
 */
function placeCaptions(items: HTMLElement[], wall: (Box | null)[], copy: Box, W: number, H: number) {
  const gap = 8, edge = 6;
  const hits = (r: Box, o: Box, m: number) =>
    r.x < o.x + o.w + m && r.x + r.w + m > o.x && r.y < o.y + o.h + m && r.y + r.h + m > o.y;
  items.forEach((el, i) => {
    const a = wall[i];
    const cap = el.querySelector<HTMLElement>('.wall__cap');
    if (!a || !cap) return;
    const fits = (x: number, y: number, cw: number, ch: number) =>
      !(x < edge || y < edge || x + cw > W - edge || y + ch > H - edge) &&
      !hits({ x, y, w: cw, h: ch }, copy, 10) &&
      !wall.some((o, j) => j !== i && o && hits({ x, y, w: cw, h: ch }, o, 4));
    const spots = (cw: number, ch: number): [string, number, number][] => [
      ['below', a.x, a.y + a.h + gap],
      ['below', a.x + a.w - cw, a.y + a.h + gap],
      ['above', a.x, a.y - ch - gap],
      ['above', a.x + a.w - cw, a.y - ch - gap],
      ['right', a.x + a.w + gap + 2, a.y],
      ['right', a.x + a.w + gap + 2, a.y + a.h - ch],
      ['left', a.x - cw - gap - 2, a.y],
      ['left', a.x - cw - gap - 2, a.y + a.h - ch],
    ];
    // Full caption in the paper beside the window; else the name alone in the paper; else the
    // name alone as a slim tab along the lower edge of the visible photograph.
    delete cap.dataset.compact;
    let pick = spots(cap.offsetWidth, cap.offsetHeight).find(([, x, y]) => fits(x, y, cap.offsetWidth, cap.offsetHeight));
    if (!pick) {
      cap.dataset.compact = '';
      const cw = cap.offsetWidth, ch = cap.offsetHeight;
      pick = spots(cw, ch).find(([, x, y]) => fits(x, y, cw, ch));
      if (!pick) {
        const vx0 = Math.max(a.x, 0), vy1 = Math.min(a.y + a.h, H);
        pick = ['inside', vx0 + 6, vy1 - ch - 6];
      }
    }
    cap.dataset.cap = pick[0];
    cap.style.setProperty('--cap-x', `${Math.round(pick[1] - a.x)}px`);
    cap.style.setProperty('--cap-y', `${Math.round(pick[2] - a.y)}px`);
  });
}

/** Small deterministic jitter so the motion is uneven but identical on every visit. */
function jitter(i: number, amount: number): number {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return (s - Math.floor(s) - 0.5) * 2 * amount;
}

function init() {
  const root = document.querySelector<HTMLElement>('[data-wall]');
  if (!root) return;
  const stage = root.querySelector<HTMLElement>('[data-wall-stage]')!;
  const track = root.querySelector<HTMLElement>('[data-wall-track]')!;
  const viewport = root.querySelector<HTMLElement>('[data-wall-viewport]')!;
  const copy = root.querySelector<HTMLElement>('[data-wall-copy]')!;
  const head = root.querySelector<HTMLElement>('[data-wall-head]')!;
  const more = root.querySelector<HTMLElement>('[data-wall-more]')!;
  const prev = root.querySelector<HTMLButtonElement>('[data-wall-prev]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-wall-next]')!;
  const items = [...root.querySelectorAll<HTMLElement>('[data-wall-item]')];

  const phone = window.matchMedia(PHONE_QUERY).matches;
  const tablet = !phone && window.matchMedia(TABLET_QUERY).matches;
  const mobile = phone || tablet;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector<HTMLElement>('.site-header');
  const headerH = header ? header.getBoundingClientRect().height : 64;

  performance.mark('wall:measure');
  // 1. Measure the wall as CSS drew it.
  const stageBox = stage.getBoundingClientRect();
  const W = stageBox.width;
  const H = stageBox.height;
  lastSize = { w: window.innerWidth, h: window.innerHeight };
  const wall: (Box | null)[] = items.map((el) => {
    if (phone && el.dataset.mobile !== 'true') return null;
    if (tablet && el.dataset.tablet !== 'true') return null;
    const b = el.getBoundingClientRect();
    return { x: b.left - stageBox.left, y: b.top - stageBox.top, w: b.width, h: b.height };
  });

  // Measured with the wall, before anything is written, so it costs no extra layout.
  const copyRect = copy.getBoundingClientRect();
  const copyBox = { x: copyRect.left - stageBox.left, y: copyRect.top - stageBox.top, w: copyRect.width, h: copyRect.height };
  // Hover captions are only needed once the visitor points at a window: place them when the
  // browser is idle, so returning to this page (Back) does not wait on their measurements.
  {
    const run = () => { if (root.isConnected) placeCaptions(items, wall, copyBox, W, H); };
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const handle = idle ? idle(run, { timeout: 1200 }) : window.setTimeout(run, 200);
    cleanup.push(() => (idle ? (window as Window & { cancelIdleCallback: (h: number) => void }).cancelIdleCallback(handle) : window.clearTimeout(handle)));
  }

  performance.mark('wall:geometry');
  // 2. Carousel geometry.
  gsap.set(head, { autoAlpha: 0 }); // measurable, still hidden
  const headBox = head.getBoundingClientRect();
  const padL = parseFloat(getComputedStyle(head).paddingLeft) || 24;
  const label = items[0]?.querySelector<HTMLElement>('.wall__label');
  const labelH = label ? label.getBoundingClientRect().height : 48;
  const colGap = phone ? 12 : tablet ? 18 : 24;
  const rowGap = phone ? 18 : tablet ? 22 : 26;
  const below = phone ? 20 : tablet ? 28 : 36;
  const top0 = headBox.bottom - stageBox.top + (phone ? 18 : 28);
  // Card proportions flex within a range so the two rows fill the height under the heading.
  const [minAspect, maxAspect] = phone ? [0.72, 0.9] : tablet ? [0.86, 1.1] : [1.12, 1.36];
  const visibleCols = phone ? 2.2 : tablet ? 2.6 : Math.min(Math.max(W / 270, 3.3), 5.6);
  const chFromH = (H - top0 - below - 2 * labelH - rowGap) / 2;
  const cw = Math.max(96, Math.min(chFromH * maxAspect, (W - padL) / visibleCols - colGap));
  const ch = Math.min(chFromH, cw / minAspect);
  const rowTop = top0 + Math.max(0, (H - top0 - below - (2 * ch + 2 * labelH + rowGap)) / 2);
  const pitch = cw + colGap;
  const cols = Math.ceil(items.length / 2);
  const carousel: Box[] = items.map((_, slot) => ({
    x: padL + Math.floor(slot / 2) * pitch,
    y: rowTop + (slot % 2) * (ch + labelH + rowGap),
    w: cw,
    h: ch,
  }));
  const moreBox: Box = {
    x: padL + cols * pitch + (phone ? 0 : colGap),
    y: rowTop,
    w: phone ? Math.min(W - 2 * padL, cw * 2.1) : tablet ? cw * 1.9 : cw * 1.6,
    h: 2 * ch + labelH + rowGap,
  };
  const trackWidth = moreBox.x + moreBox.w + padL;
  const minX = Math.min(0, W - trackWidth);
  const clampX = (x: number) => Math.min(0, Math.max(minX, x));
  const snapX = (x: number) => (x <= minX + 1 ? minX : clampX(Math.round(x / pitch) * pitch));

  root.classList.add('is-live', 'is-rest');

  ctx = gsap.context(() => {
    performance.mark('wall:start-state');
    // 3. Start state: every window at its wall rectangle (hidden ones wait at their carousel slot).
    items.forEach((el, i) => {
      const from = wall[i] ?? carousel[i];
      gsap.set(el, { x: from.x, y: from.y, width: from.w, height: from.h, rotation: 0, transformOrigin: '50% 50%' });
      if (!wall[i]) gsap.set(el, { autoAlpha: 0 });
    });
    gsap.set(more, { x: moreBox.x, y: moreBox.y, width: moreBox.w, height: moreBox.h, autoAlpha: 0 });
    gsap.set(track, { x: 0 });

    performance.mark('wall:timeline');
    // 4. The gathering timeline (duration 1).
    const tl = gsap.timeline({ paused: true, defaults: { overwrite: false } });
    const COPY_OUT = 0.26;
    const HEAD_FROM = 0.8;
    tl.to(copy, { autoAlpha: 0, y: mobile ? -24 : -36, scale: 0.97, duration: COPY_OUT, ease: 'power1.in' }, 0);

    // Plan every path against every other window, the copy and the heading (see wall-schedule.ts).
    const t0 = performance.now();
    const { plans, cost } = cachedSchedule({
      wall,
      carousel,
      stage: { w: W, h: H },
      copy: copyBox,
      copyUntil: COPY_OUT - 0.04,
      head: { x: 0, y: 0, w: W, h: headBox.bottom - stageBox.top + 8 },
      headFrom: HEAD_FROM,
      firstStart: 0.02,
      stagger: phone ? 0.02 : tablet ? 0.014 : 0.01,
      lastEnd: 0.93,
      minDur: phone ? 0.4 : 0.42,
      maxDur: phone ? 0.62 : 0.7,
    });
    // The heading arrives as the last windows settle, so the end of the movement and the
    // appearance of the carousel overlap instead of leaving a pause between them.
    const lastLanding = Math.max(0, ...plans.map((p) => (p ? p.start + p.dur : 0)));
    const HEAD_IN = Math.min(0.88, Math.max(HEAD_FROM, lastLanding - 0.07));
    if (location.search.includes('wall-debug')) (window as any).__wall = { tl, plans, cost, wall, carousel, ms: Math.round(performance.now() - t0) };

    items.forEach((el, i) => {
      const a = wall[i];
      const b = carousel[i];
      const plan = plans[i];
      const lbl = el.querySelector('.wall__label');
      if (!a || !plan) {
        tl.set(el, { autoAlpha: 1 }, 0.5);
        if (lbl) tl.set(lbl, { opacity: 1 }, 0.5);
        return;
      }
      const ph = phases(plan);
      const end = plan.start + plan.dur;
      const dx = b.x - a.x;
      // Tilt stays small enough that the turned window grows by at most 5 px, inside the planner's margin.
      const maxTilt = (Math.asin(Math.min(1, 5 / Math.max(a.w, a.h, b.w, b.h))) * 180) / Math.PI;
      const tilt = Math.sign(dx || 1) * Math.min(1.4, maxTilt, Math.abs(dx) / 520) * (0.75 + Math.abs(jitter(i + 7, 0.25)));
      tl.to(el, { x: b.x, duration: ph.x[1] - ph.x[0], ease: 'power2.inOut' }, ph.x[0]);
      tl.to(el, { y: b.y, duration: ph.y[1] - ph.y[0], ease: 'power2.inOut' }, ph.y[0]);
      tl.to(el, { width: b.w, height: b.h, duration: ph.size[1] - ph.size[0], ease: 'power2.inOut' }, ph.size[0]);
      tl.to(el, { rotation: tilt, duration: plan.dur * 0.45, ease: 'sine.out' }, plan.start);
      tl.to(el, { rotation: 0, duration: plan.dur * 0.55, ease: 'sine.inOut' }, plan.start + plan.dur * 0.45);
      if (lbl) tl.fromTo(lbl, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.07, ease: 'none' }, end - 0.03);
    });
    tl.fromTo(head, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power1.out' }, HEAD_IN);
    tl.to(more, { autoAlpha: 1, duration: 0.1, ease: 'none' }, HEAD_IN + 0.02);
    tl.set({}, {}, 1);

    performance.mark('wall:carousel');
    // 5. Carousel behaviour, live only when settled.
    let live = false;
    let dragged = false;
    // Back to this page: the carousel returns to the offset it had when the visitor left, as soon
    // as it is live (the restored scroll position decides that).
    let pendingX: number | null = null;
    if (arrivedBy === 'traverse') {
      const saved = Number(sessionStorage.getItem(SAVED_X));
      if (Number.isFinite(saved) && saved < 0) pendingX = saved;
    }
    arrivedBy = undefined;

    const currentX = () => Number(gsap.getProperty(track, 'x')) || 0;
    const updateControls = () => {
      const x = currentX();
      prev.disabled = !live || x >= -1;
      next.disabled = !live || x <= minX + 1;
    };
    const moveTo = (x: number, duration = 0.7) => {
      gsap.to(track, {
        x: clampX(x), duration, ease: 'power3.out', overwrite: true,
        onUpdate: updateControls, onComplete: () => { drag?.update(); updateControls(); },
      });
    };
    const page = () => Math.max(1, Math.floor((W - padL) / pitch)) * pitch;

    // Drag is created off the critical path: at idle, or at the first press on the carousel,
    // whichever comes first (a press creates it before the press reaches the track).
    const makeDrag = () => {
      if (drag || !root.isConnected) return;
      drag = Draggable.create(track, {
      type: 'x',
      bounds: { minX, maxX: 0 },
      inertia: true,
      edgeResistance: 0.85,
      dragClickables: true,
      allowNativeTouchScrolling: true,
      minimumMovement: 6,
      cursor: 'grab',
      activeCursor: 'grabbing',
      snap: { x: snapX },
      onPress() { dragged = false; },
      onDragStart() { dragged = true; },
      onDrag: updateControls,
      onThrowUpdate: updateControls,
      onThrowComplete: updateControls,
      })[0];
      if (live) { drag.enable(); drag.update(); } else drag.disable();
    };
    {
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      const handle = idle ? idle(makeDrag, { timeout: 600 }) : window.setTimeout(makeDrag, 300);
      viewport.addEventListener('pointerdown', makeDrag, { capture: true, once: true });
      cleanup.push(() => {
        if (idle) (window as Window & { cancelIdleCallback: (h: number) => void }).cancelIdleCallback(handle);
        else window.clearTimeout(handle);
        viewport.removeEventListener('pointerdown', makeDrag, { capture: true });
      });
    }

    const setLive = (on: boolean) => {
      if (on === live) return;
      live = on;
      root.classList.toggle('is-carousel', on);
      if (on) {
        drag?.enable();
        if (pendingX !== null) {
          gsap.set(track, { x: clampX(pendingX) });
          drag?.update();
          pendingX = null;
        }
      } else {
        drag?.disable();
        if (Math.abs(currentX()) > 0.5) moveTo(0, 0.45);
      }
      updateControls();
    };
    // Live once the last window has landed (items finish by 0.97), before the pin fully releases.
    tl.eventCallback('onUpdate', () => {
      setLive(tl.progress() >= 0.975);
      // Captions belong to the wall at rest, never to the movement.
      root.classList.toggle('is-rest', tl.progress() < 0.004);
    });

    const onClickCapture = (e: MouseEvent) => {
      if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; }
    };
    const onPrev = () => moveTo(snapX(currentX() + page()));
    const onNext = () => moveTo(snapX(currentX() - page()));
    const onKey = (e: KeyboardEvent) => {
      if (!live) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); onNext(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); onPrev(); }
    };
    const onFocus = (e: FocusEvent) => {
      if (!live) return;
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-wall-item], [data-wall-more]');
      if (!el) return;
      const box = el === more ? moreBox : carousel[items.indexOf(el)];
      if (!box) return;
      const x = currentX();
      if (box.x + x < padL || box.x + box.w + x > W - padL) moveTo(snapX(-(box.x - padL)), 0.5);
    };
    const onWheel = (e: WheelEvent) => {
      if (!live || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      gsap.set(track, { x: clampX(currentX() - e.deltaX) });
      drag?.update();
      updateControls();
    };
    track.addEventListener('click', onClickCapture, true);
    prev.addEventListener('click', onPrev);
    next.addEventListener('click', onNext);
    viewport.addEventListener('keydown', onKey);
    viewport.addEventListener('focusin', onFocus);
    viewport.addEventListener('wheel', onWheel, { passive: false });
    cleanup.push(() => {
      track.removeEventListener('click', onClickCapture, true);
      prev.removeEventListener('click', onPrev);
      next.removeEventListener('click', onNext);
      viewport.removeEventListener('keydown', onKey);
      viewport.removeEventListener('focusin', onFocus);
      viewport.removeEventListener('wheel', onWheel);
    });

    performance.mark('wall:scroll');
    // 6. Scroll control.
    const pinLength = () => H * (reduce ? 0.45 : mobile ? 1.05 : 1.6);
    if (reduce) {
      // Immediate change of layout at a threshold, with a short fade instead of travel.
      let state = 0;
      ScrollTrigger.create({
        trigger: stage,
        start: `top ${headerH}px`,
        end: () => `+=${pinLength()}`,
        pin: true,
        onUpdate(self) {
          const want = self.progress > 0.2 ? 1 : 0;
          if (want === state) return;
          state = want;
          gsap.fromTo(viewport, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' });
          tl.progress(want);
        },
      });
    } else {
      const st = ScrollTrigger.create({
        trigger: stage,
        start: `top ${headerH}px`,
        end: () => `+=${pinLength()}`,
        pin: true,
        scrub: mobile ? 0.6 : 0.9,
        animation: tl,
        anticipatePin: 1,
      });
      // Arriving mid-page (Back, or a reload further down) shows the matching state at once
      // instead of replaying the gathering from the top. (Creating the trigger already measured it.)
      if (st.progress > 0) {
        tl.progress(st.progress);
        st.getTween?.()?.progress(1);
      }
    }
    updateControls();
  }, root);
}

/**
 * The planner's result depends only on the measured geometry, so it is kept for the session: a
 * return to the homepage (Back) re-uses it instead of re-planning on the main thread.
 */
function cachedSchedule(input: Parameters<typeof schedule>[0]) {
  const r = (b: Box | null) => (b ? `${Math.round(b.x)},${Math.round(b.y)},${Math.round(b.w)},${Math.round(b.h)}` : '-');
  const key = `site1.plan:${input.stage.w}x${input.stage.h}:${input.wall.map(r).join(';')}|${input.carousel.map(r).join(';')}|${r(input.copy)}|${r(input.head)}`;
  try {
    const hit = sessionStorage.getItem(key);
    if (hit) return JSON.parse(hit) as ReturnType<typeof schedule>;
  } catch {}
  const result = schedule(input);
  try {
    sessionStorage.setItem(key, JSON.stringify(result));
  } catch {}
  return result;
}

function teardown() {
  cleanup.forEach((f) => f());
  cleanup = [];
  drag?.kill();
  drag = null;
  ctx?.revert();
  ctx = null;
  document.querySelector('[data-wall]')?.classList.remove('is-live', 'is-carousel');
}

function onResize() {
  window.clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    if (!document.querySelector('[data-wall]')) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Phones resize the viewport as the address bar moves; rebuild only for real layout changes.
    if (w === lastSize.w && Math.abs(h - lastSize.h) < 120) return;
    const y = window.scrollY;
    teardown();
    init();
    ScrollTrigger.refresh();
    window.scrollTo(0, y);
  }, 200);
}

document.addEventListener('astro:before-preparation', (e) => {
  arrivedBy = (e as Event & { navigationType?: string }).navigationType;
  const track = document.querySelector<HTMLElement>('[data-wall-track]');
  if (track) sessionStorage.setItem(SAVED_X, String(Math.round(new DOMMatrix(getComputedStyle(track).transform).m41)));
});
function start() {
  performance.mark('wall:begin');
  init();
  performance.mark('wall:end');
  document.dispatchEvent(new CustomEvent('wall:ready'));
}
document.addEventListener('astro:page-load', () => {
  // A photograph returning to the wall at rest asks for the wall to be built after it lands: the
  // CSS wall already looks exactly like the built one, so nothing visible waits on this work.
  const root = document.documentElement;
  if (root.dataset.wallDefer && document.querySelector('[data-wall]')) {
    delete root.dataset.wallDefer;
    let done = false;
    const go = () => { if (!done) { done = true; start(); } };
    document.addEventListener('window:returned', go, { once: true });
    window.setTimeout(go, 1500);
    return;
  }
  start();
});
document.addEventListener('astro:before-swap', teardown);
window.addEventListener('resize', onResize);
