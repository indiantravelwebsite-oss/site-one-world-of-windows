/**
 * Opening a window: one photograph travels between the homepage window and the destination hero,
 * forward on click and back on Browser Back.
 *
 * Movement. The photograph is an overlay on <html> (outside the body Astro swaps). Its path is computed
 * once from the flight's ease and handed to the compositor as keyframes (Web Animations): an outer box
 * scaled to the current rectangle, an inner image counter-scaled so it always shows the cover crop at
 * the photograph's focal point (the same arithmetic as object-fit: cover + object-position). Building
 * the next page, laying it out and decoding its images happen on the main thread while the compositor
 * keeps the photograph moving, so the page change no longer shows as a stall.
 *
 * Page change. Window flights skip the browser's view transition, which stops all drawing while the
 * page is swapped and snapshotted. The flight cross-fades itself: the page being left fades to bare
 * paper, the arriving page's words and details fade in on the compositor. Other navigations keep the
 * view transition.
 *
 * Forward. The target is measured before navigating, from the destination hero markup built off-screen,
 * so the flight is a single movement with one ease. If the real hero differs from the measurement, or
 * the page scrolls or resizes, the movement is rebuilt from where the photograph is to the new target,
 * blending over the rest of the flight, so neither position nor speed jumps.
 *
 * Handoffs. The travelling copy is decoded before the original window is hidden. The hero image is
 * decoded before the copy is removed. A sharper file fades in under the same crop when decoded.
 *
 * Back. The hero photograph returns to the window it left, from the rectangle remembered at the click
 * when the viewport and restored scroll match; otherwise from the window measured once the homepage
 * has restored its scroll and carousel offset (wall:ready) and laid them out. A hero scrolled out of
 * view returns from the top edge. Text it would pass over (the hero copy, the carousel heading) stays
 * hidden until the photograph has cleared it. Without a visible window, the photograph fades.
 *
 * Ownership. One Flight owns every animation, delayed call and pending image wait; abort() cancels them
 * and leaves the current page fully visible.
 *
 * Not taken over: modified clicks, non-primary buttons, reduced motion, missing data. Those follow the
 * link normally through Astro's router.
 */
import gsap from 'gsap';
import { navigate } from 'astro:transitions/client';

type Box = { x: number; y: number; w: number; h: number };

const TRAVEL = 0.8; // seconds, window to hero
const RETURN = 0.68; // seconds, hero to window
/** cubic-bezier easing as a function of progress (x), solved for t by Newton iteration. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const a = (a1: number, a2: number) => 1 - 3 * a2 + 3 * a1, b = (a1: number, a2: number) => 3 * a2 - 6 * a1, c = (a1: number) => 3 * a1;
  const at = (t: number, a1: number, a2: number) => ((a(a1, a2) * t + b(a1, a2)) * t + c(a1)) * t;
  const slope = (t: number, a1: number, a2: number) => 3 * a(a1, a2) * t * t + 2 * b(a1, a2) * t + c(a1);
  return (x: number) => {
    if (x <= 0 || x >= 1) return x;
    let t = x;
    for (let i = 0; i < 8; i++) { const d = slope(t, x1, x2); if (Math.abs(d) < 1e-6) break; t -= (at(t, x1, x2) - x) / d; }
    return at(t, y1, y2);
  };
}
/** Leaves its window decisively, then settles long and precisely: no slow start, no overshoot. */
const FLIGHT_EASE = bezier(0.32, 0, 0.12, 1);
const HERO_SIZES = '(min-width: 1000px) 140vh, 113vw';
const RETURN_KEY = 'site1.window.return';
type ReturnInfo = { slug: string; box: Box; y: number; vw: number; vh: number; rest: boolean };
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
const same = (a: Box, b: Box) => Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.w - b.w) < 0.5 && Math.abs(a.h - b.h) < 0.5;
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const hits = (a: Box, b: Box, m = 0) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;
const focalOf = (img: HTMLImageElement): [number, number] => {
  const m = (img.style.objectPosition || '50% 50%').match(/([\d.]+)%\s+([\d.]+)%/);
  return m ? [+m[1] / 100, +m[2] / 100] : [0.5, 0.5];
};
const ratioOf = (img: HTMLImageElement) => (img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1.5);
/** Resolves when the image is decoded and paintable, or after `ms` at the latest. */
const decoded = (img: HTMLImageElement, ms = 2500) =>
  Promise.race([
    img.decode().catch(() => new Promise<void>((r) => {
      img.addEventListener('load', () => img.decode().then(r, r), { once: true });
      img.addEventListener('error', () => r(), { once: true });
    })),
    new Promise<void>((r) => window.setTimeout(r, ms)),
  ]);

/* ---------- The travelling photograph ---------- */

class Photo {
  el = document.createElement('div');
  inner = document.createElement('div');
  lift = document.createElement('div');
  base = new Image();
  hi: HTMLImageElement | null = null;
  T: Box; // layout size of the outer box: the largest rectangle of the journey, rastered once
  ratio: number;
  fx: number;
  fy: number;
  innerW = 1;

  constructor(src: string, ratio: number, focal: [number, number], size: Box) {
    this.ratio = ratio;
    [this.fx, this.fy] = focal;
    this.T = size;
    this.el.className = 'window-flight';
    this.el.setAttribute('aria-hidden', 'true');
    this.inner.className = 'window-flight__img';
    this.lift.className = 'window-flight__lift';
    this.base.alt = '';
    this.base.decoding = 'async';
    this.base.src = src;
    this.inner.append(this.base);
    this.el.append(this.inner);
    this.size(size);
  }

  size(T: Box) {
    this.T = T;
    this.el.style.width = `${T.w}px`;
    this.el.style.height = `${T.h}px`;
    // Inner image: cover of T at the photograph's own proportions.
    const iw = Math.max(T.w, T.h * this.ratio);
    this.innerW = iw;
    this.inner.style.width = `${iw}px`;
    this.inner.style.height = `${iw / this.ratio}px`;
  }

  /** The two transforms that show the photograph as an object-fit: cover crop of box B, zoomed by z
   *  about B's centre: the outer box, and the image inside it counter-scaled. */
  transforms(B: Box, z = 1): [string, string] {
    const sx = B.w / this.T.w, sy = B.h / this.T.h;
    const iw = Math.max(B.w, B.h * this.ratio), ih = iw / this.ratio; // cover of B
    let ox = (B.w - iw) * this.fx, oy = (B.h - ih) * this.fy;
    ox = B.w / 2 + z * (ox - B.w / 2);
    oy = B.h / 2 + z * (oy - B.h / 2);
    const k = (iw * z) / this.innerW;
    return [
      `translate3d(${B.x}px, ${B.y}px, 0) scale(${sx}, ${sy})`,
      `translate3d(${ox / sx}px, ${oy / sy}px, 0) scale(${k / sx}, ${k / sy})`,
    ];
  }
  render(B: Box, z = 1) {
    const [o, i] = this.transforms(B, z);
    this.el.style.transform = o;
    this.inner.style.transform = i;
  }

  /** A sharper file under the same crop; it fades in once decoded. */
  sharpen(img: HTMLImageElement | null, fade: boolean) {
    if (!img || this.hi) return;
    const hi = img.cloneNode() as HTMLImageElement;
    hi.alt = '';
    hi.style.opacity = fade ? '0' : '1';
    this.hi = hi;
    this.inner.append(hi);
    if (fade) hi.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'linear', fill: 'forwards' });
  }

  mount() {
    document.documentElement.append(this.lift, this.el);
  }
  remove() {
    this.el.remove();
    this.lift.remove();
  }
}

/* ---------- Sharper hero files, fetched on intent ---------- */

const sharp = new Map<string, Promise<HTMLImageElement | null>>();
function heroSrcset(link: HTMLAnchorElement): string {
  const img = link.querySelector('img');
  const ext = (img?.currentSrc.match(/\.(avif|webp|jpg)(\?|$)/) || [])[1] || 'jpg';
  const source = link.querySelector<HTMLSourceElement>(`source[type="image/${ext === 'jpg' ? 'jpeg' : ext}"]`);
  return source?.srcset || img?.srcset || '';
}
function prefetchSharp(link: HTMLAnchorElement) {
  const slug = link.dataset.windowLink;
  if (!slug || sharp.has(slug)) return;
  const img = new Image();
  img.decoding = 'async';
  img.sizes = HERO_SIZES; // the same choice the hero will make, so the hero finds it in the cache
  img.srcset = heroSrcset(link);
  sharp.set(slug, img.decode().then(() => img, () => null));
}

/* ---------- Where the hero will be ---------- */

function headerHeight() {
  const h = document.querySelector('.site-header');
  return h ? h.getBoundingClientRect().height : 64;
}
/** The hero's rectangle on the destination page at scroll 0, measured from the same markup off-screen.
 *  The photograph sits first on phones and pinned in the left column from 1000px, so the words beside
 *  it do not move it; only the frame, its caption line and the trip line under it are built. */
function measureHero(): Box {
  const tpl = document.createElement('div');
  tpl.className = 'dest-measure';
  tpl.setAttribute('aria-hidden', 'true');
  tpl.innerHTML =
    '<article class="dest"><div class="wrap dest__grid"><figure class="dest-hero"><div class="dest-hero__window">' +
    '<div class="window__frame"><div class="window__pic dest-hero__pic"></div></div>' +
    '<figcaption class="window__label"><span class="label">M</span></figcaption></div>' +
    '<div class="dest-trip">M</div></figure><div class="dest-main"></div></div></article>';
  document.body.append(tpl);
  const t = tpl.getBoundingClientRect();
  const p = boxOf(tpl.querySelector('.dest-hero__pic')!);
  tpl.remove();
  return { x: p.x, y: headerHeight() + (p.y - t.top), w: p.w, h: p.h };
}

/* ---------- The flight ---------- */

type Kind = 'open' | 'return';
/** Compositor animations: the photograph keeps moving while the page underneath is being built. */
type Anim = Animation;
const SAMPLES = 48; // keyframes per movement: the compositor interpolates linearly between them
const fadeIn = (el: Element, ms: number, delay = 0, easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)') =>
  el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, delay, easing, fill: 'backwards' });

class Flight {
  kind: Kind;
  slug: string;
  path: string;
  photo: Photo;
  start!: Box;
  target!: Box; // current destination of the movement
  blend: { from: Box; to: Box; p0: number } | null = null;
  z0 = 1;
  t0 = 0; // when the movement began (performance.now)
  dur = 0; // its length in ms
  moving: Anim[] = []; // the photograph's two transforms, on the compositor
  arrive: (() => void) | null = null;
  remembered = false; // the return target came from the moment of the click, not a fresh measurement
  alive = true;
  swapped = false;
  arrived = false;
  landing = false;
  returning = false;
  keyboard = false;
  restore: Array<() => void> = []; // undoes everything this flight changed on the current page
  extras: Array<{ cancel?: () => void; kill?: () => void }> = [];

  constructor(kind: Kind, slug: string, path: string, photo: Photo) {
    this.kind = kind;
    this.slug = slug;
    this.path = path;
    this.photo = photo;
  }

  /** Destination at eased progress e, blending smoothly to a corrected target when one arrives. */
  targetAt(e: number): Box {
    if (!this.blend) return this.target;
    const { from, to, p0 } = this.blend;
    return mix(from, to, smooth((e - p0) / Math.max(0.0001, 1 - p0)));
  }
  /** Linear time progress of the movement, 0 to 1. */
  progress(now = performance.now()) {
    return this.dur ? Math.min(1, Math.max(0, (now - this.t0) / this.dur)) : 0;
  }
  /** Where the photograph is at a moment, computed (no layout read). */
  boxAt(now = performance.now()): Box {
    const e = FLIGHT_EASE(this.progress(now));
    return mix(this.start, this.targetAt(e), e);
  }
  /** Starts the movement to the target over `seconds`, with the flight's one ease. */
  fly(seconds: number, onArrive: () => void) {
    this.t0 = performance.now();
    this.dur = seconds * 1000;
    this.arrive = onArrive;
    this.build(0);
  }
  /** (Re)builds the compositor animations from linear progress `from` to the end of the movement. */
  build(from: number) {
    this.moving.forEach((a) => a.cancel());
    const outer: Keyframe[] = [], inner: Keyframe[] = [];
    const n = Math.max(6, Math.round(SAMPLES * (1 - from)));
    for (let i = 0; i <= n; i++) {
      const s = from + ((1 - from) * i) / n;
      const e = FLIGHT_EASE(s);
      const [o, inn] = this.photo.transforms(mix(this.start, this.targetAt(e), e), lerp(this.z0, 1, e));
      outer.push({ transform: o, offset: i / n });
      inner.push({ transform: inn, offset: i / n });
    }
    const remaining = Math.max(16, this.dur * (1 - from));
    const opts: KeyframeAnimationOptions = { duration: remaining, easing: 'linear', fill: 'forwards' };
    const a = this.photo.el.animate(outer, opts);
    const b = this.photo.inner.animate(inner, opts);
    this.moving = [a, b];
    a.onfinish = () => {
      if (!this.alive || this.moving[0] !== a) return;
      // Hold the end state in the element's own style, then let the animations go.
      this.photo.render(this.target, 1);
      this.arrived = true;
      const go = this.arrive;
      this.arrive = null;
      go?.();
    };
  }
  retarget(to: Box) {
    const lin = this.progress();
    const e = FLIGHT_EASE(lin);
    const now = this.targetAt(e);
    if (same(now, to)) return;
    this.blend = { from: now, to, p0: e };
    this.target = to;
    if (lin < 1 && this.moving.length) this.build(lin);
    else this.photo.render(to, 1);
  }
  track<T extends { cancel?: () => void; kill?: () => void }>(a: T): T {
    this.extras.push(a);
    return a;
  }
  /** Interrupted: cancel everything this flight started and leave the current page fully visible. */
  abort() {
    if (!this.alive) return;
    this.alive = false;
    this.moving.forEach((a) => a.cancel());
    this.extras.forEach((a) => (a.cancel ? a.cancel() : a.kill?.()));
    this.photo.remove();
    this.restore.forEach((f) => f());
    document.documentElement.removeAttribute('data-window-flight');
    document.documentElement.classList.remove('is-window-landing');
  }
  /** Completed: the photograph has handed over; words still arriving finish on their own. */
  finish() {
    if (!this.alive) return;
    this.alive = false;
    this.photo.remove();
    document.documentElement.removeAttribute('data-window-flight');
  }
}
let flight: Flight | null = null;
const end = () => { flight?.finish(); flight = null; };
const abort = () => { flight?.abort(); flight = null; };
/** Runs after the browser has laid out and painted the current state: reads then cost no extra layout. */
const afterLayout = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));
/**
 * The next navigation runs without the browser's view transition. A view transition stops all drawing
 * while the page is swapped and snapshotted, the photograph included (57 ms at normal speed, 212 ms at
 * 4x CPU in Chrome); without it the swap is an ordinary task and the compositor keeps the photograph
 * moving through it. The flight runs its own cross-fade instead. Other navigations are unaffected.
 */
function withoutViewTransition() {
  const d = document as Document & { startViewTransition?: unknown };
  if (typeof d.startViewTransition !== 'function') return;
  d.startViewTransition = (arg?: (() => unknown) | { update?: () => unknown }) => {
    const update = typeof arg === 'function' ? arg : arg?.update;
    const done = Promise.resolve().then(() => update?.());
    done.catch(() => {});
    return { updateCallbackDone: done, ready: done, finished: done, skipTransition() {}, types: new Set<string>() };
  };
  const restore = () => { delete (d as { startViewTransition?: unknown }).startViewTransition; };
  document.addEventListener('astro:after-swap', restore, { once: true });
  window.setTimeout(restore, 5000);
}
/** The page being left fades to bare paper before the swap, so it never disappears at full strength. */
function fadeOutgoing(f: Flight, ms: number) {
  for (const el of document.querySelectorAll('main, .site-footer')) {
    f.track(el.animate([{ opacity: 0 }], { duration: ms, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' }));
  }
}
/** The photograph dissolves where it is (its copy is in place beneath, or it has nowhere to land). */
function dissolve(f: Flight, ms: number, then: () => void) {
  const a = f.photo.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'linear', fill: 'forwards' });
  a.onfinish = then;
  f.track(a);
}

/* ---------- Forward ---------- */

async function open(link: HTMLAnchorElement, keyboard: boolean) {
  const item = link.closest<HTMLElement>('[data-wall-item]');
  const pic = link.querySelector<HTMLElement>('.wall__pic');
  const img = link.querySelector<HTMLImageElement>('img');
  if (!item || !pic || !img || !img.complete || !img.naturalWidth) return void navigate(link.href);

  // Remember exactly where this window is, so Back can start its return before the homepage rebuilds.
  try {
    sessionStorage.setItem(RETURN_KEY, JSON.stringify({
      slug: link.dataset.windowLink, box: boxOf(pic), y: Math.round(scrollY), vw: innerWidth, vh: innerHeight,
      rest: !!document.querySelector('[data-wall].is-rest'),
    }));
  } catch {}

  // 1. Acknowledge at once, on the original window.
  pic.classList.add('is-lifting');
  prefetchSharp(link);
  const target = measureHero();
  const photo = new Photo(img.currentSrc || img.src, ratioOf(img), focalOf(img), target);
  const f = new Flight('open', link.dataset.windowLink!, new URL(link.href).pathname, photo);
  f.keyboard = keyboard;
  f.target = target;
  f.restore.push(() => { pic.classList.remove('is-lifting'); item.classList.remove('is-away'); });
  flight = f;

  // 2. The copy is decoded before it replaces the original; the original keeps lifting meanwhile.
  await decoded(photo.base, 150);
  if (!f.alive) return;
  sharp.get(f.slug)?.then((hi) => f.alive && photo.sharpen(hi, true));

  // 3. Hand over in one frame: same rectangle (including the lift), same crop, same hover zoom.
  f.start = boxOf(pic);
  f.z0 = new DOMMatrix(getComputedStyle(img).transform).a || 1;
  photo.render(f.start, f.z0);
  photo.lift.style.transform = `translate(${f.start.x}px, ${f.start.y}px)`;
  photo.lift.style.width = `${f.start.w}px`;
  photo.lift.style.height = `${f.start.h}px`;
  photo.mount();
  item.classList.add('is-away');
  pic.classList.remove('is-lifting');
  f.track(photo.lift.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 300, easing: 'ease-out', fill: 'forwards' }));

  // 4. The wall stays as quiet context; its words step back first.
  const others = [...document.querySelectorAll('[data-wall-item]')].filter((el) => el !== item);
  const words = [...document.querySelectorAll('.wall__copy > *, .wall__head > *, .wall__more')];
  others.forEach((el) => f.track(el.animate([{ opacity: 0.4 }], { duration: 300, easing: 'ease-out', fill: 'forwards' })));
  words.forEach((el) => f.track(el.animate([{ opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' })));

  // Scrolling or resizing mid-flight moves the hero; follow it without a jump.
  const follow = () => {
    if (!f.alive || !f.swapped || f.arrived) return;
    const hero = document.querySelector(`[data-hero-pic="${f.slug}"]`);
    if (hero) f.retarget(boxOf(hero));
  };
  const unfollow = () => { window.removeEventListener('scroll', follow); window.removeEventListener('resize', follow); };
  window.addEventListener('scroll', follow, { passive: true });
  window.addEventListener('resize', follow);
  f.restore.push(unfollow);

  // 5. One movement, one ease, on the compositor. Words and the rest of the page arrive with the page.
  performance.mark('window:fly');
  f.fly(TRAVEL, () => { unfollow(); if (f.swapped) land(f); });
  fadeOutgoing(f, 180);

  withoutViewTransition();
  navigate(link.href);
}

/** On the destination page, at the swap: the page is present but quiet; words arrive in the latter part. */
function arriveOpen(f: Flight) {
  f.swapped = true;
  document.documentElement.setAttribute('data-window-flight', 'open');
  document.documentElement.classList.add('is-window-landing');
  const heroPic = document.querySelector<HTMLElement>(`[data-hero-pic="${f.slug}"]`);
  const heroImg = heroPic?.querySelector<HTMLImageElement>('img');
  const text = [...document.querySelectorAll('.dest-words > *')];
  const rest = [...document.querySelectorAll('.dest-hero__window .window__label, .dest-trip, .dest-main > :not(.dest-words), .site-footer')];
  f.restore.push(() => document.documentElement.classList.remove('is-window-landing'));
  if (!heroPic || !heroImg) return void dissolve(f, 250, end);
  heroImg.style.opacity = '0';
  f.restore.push(() => { heroImg.style.opacity = ''; });
  // Words begin once the wall's cross-fade (0.34 s from the swap) is about three-quarters done, so the
  // two compositions never show at full strength together and the paper is never empty for long.
  // They run on the compositor from their first keyframe, so nothing here reads the new page's layout.
  const at = (f.progress() * f.dur) / 1000;
  const wordsIn = (Math.max(at + 0.16, TRAVEL * 0.3) - at) * 1000;
  const restIn = (Math.max(at + 0.1, TRAVEL * 0.62) - at) * 1000;
  text.forEach((el, i) => f.track(el.animate(
    [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 420, delay: wordsIn + i * 60, easing: 'cubic-bezier(0.33, 1, 0.68, 1)', fill: 'backwards' },
  )));
  rest.forEach((el) => f.track(fadeIn(el, 450, restIn, 'linear')));
  // The real hero, measured once the page has been laid out for its first frame; normally identical
  // to the off-screen measurement, in which case nothing changes.
  afterLayout(() => { if (f.alive && !f.arrived) f.retarget(boxOf(heroPic)); });
  if (f.arrived) land(f);
}

/** The photograph has reached the hero: hand over to the real image once it is decoded. */
async function land(f: Flight) {
  if (!f.alive || f.landing) return;
  f.landing = true;
  // The words keep arriving after the flight ends: they are no longer the flight's to cancel.
  f.extras = [];
  document.documentElement.classList.remove('is-window-landing'); // the hero's rule and matte arrive
  const heroImg = document.querySelector<HTMLImageElement>(`[data-hero-pic="${f.slug}"] img`);
  if (heroImg) await decoded(heroImg, 3000);
  if (!f.alive) return;
  if (heroImg) heroImg.style.opacity = '';
  if (f.keyboard) document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
  // The real hero is in place beneath; dissolve the copy rather than drop it in one frame, so the
  // last sub-pixel resampling difference between the two never shows as a flicker.
  dissolve(f, 160, () => { if (flight === f) end(); });
}

/* ---------- Back ---------- */

function leaveForReturn(heroPic: HTMLElement, heroImg: HTMLImageElement) {
  const box = boxOf(heroPic);
  if (box.w <= 0 || box.y >= innerHeight) return;
  // A hero scrolled up out of view (phones) still returns: it comes back in from the top edge,
  // the way it left, rather than from thousands of pixels above.
  const from = box.y + box.h > 0 ? box : { ...box, y: -box.h };
  const photo = new Photo(heroImg.currentSrc || heroImg.src, ratioOf(heroImg), focalOf(heroImg), from);
  photo.render(from);
  photo.mount();
  heroImg.style.visibility = 'hidden';
  const f = new Flight('return', heroPic.dataset.heroPic!, '/', photo);
  f.start = from;
  f.target = from;
  f.restore.push(() => { heroImg.style.visibility = ''; });
  flight = f;
}

function hidePage(f: Flight, page: HTMLElement[]) {
  page.forEach((el) => { el.style.opacity = '0'; });
  f.restore.push(() => page.forEach((el) => { el.style.opacity = ''; }));
}
function showPage(f: Flight, page: HTMLElement[], ms: number, delay = 0) {
  page.forEach((el) => { el.style.opacity = ''; f.track(fadeIn(el, ms, delay)); });
}
const pageParts = () => [...document.querySelectorAll<HTMLElement>('main, .site-footer')];

function arriveReturn(f: Flight) {
  f.swapped = true;
  document.documentElement.setAttribute('data-window-flight', 'return');
  const page = pageParts();
  let info: ReturnInfo | null = null;
  try { info = JSON.parse(sessionStorage.getItem(RETURN_KEY) || 'null'); } catch {}
  // The window's rectangle is known exactly when the viewport and the restored scroll match the moment
  // of the click: the return can start now, without waiting for the homepage to rebuild.
  const known = !!info && info.slug === f.slug && info.vw === innerWidth && info.vh === innerHeight && Math.abs(scrollY - info.y) < 2;
  if (known && info!.rest && info!.y < 2) {
    // Wall at rest: the CSS wall already is the final picture. Show it now; build the wall after landing.
    document.documentElement.dataset.wallDefer = '1';
    f.restore.push(() => document.dispatchEvent(new CustomEvent('window:returned')));
    f.remembered = true;
    beginReturn(f, info!.box, true);
    return;
  }
  // Otherwise the homepage appears once its scroll and carousel offset are restored (wall:ready).
  hidePage(f, page);
  if (known) { f.remembered = true; beginReturn(f, info!.box, false); }
  // If the wall never reports ready, return anyway rather than hang.
  else f.track(gsap.delayedCall(0.6, () => f.alive && returnHome(f)));
}

type Held = { el: HTMLElement; box: Box | null; out: boolean };
const heldWords = new WeakMap<Flight, Held[]>();

/** Words the photograph will pass over stay hidden until it has cleared them. Their boxes are read in
 *  the first frame after layout, so holding them costs no layout of its own. */
function holdWords(f: Flight) {
  const words: Held[] = [...document.querySelectorAll<HTMLElement>('.wall__copy > *, .wall__head > *')].map((el) => ({ el, box: null, out: false }));
  words.forEach((w) => { w.el.style.opacity = '0'; });
  f.restore.push(() => words.forEach((w) => { w.el.style.opacity = ''; }));
  heldWords.set(f, words);
  afterLayout(() => { if (f.alive) words.forEach((w) => { const b = boxOf(w.el); w.box = b.w > 0 && b.h > 0 ? b : null; if (!w.box) release(f, w); }); });
}
function release(f: Flight, w: Held, ms = 300) {
  if (w.out) return;
  w.out = true;
  w.el.style.opacity = '';
  f.track(fadeIn(w.el, ms));
}
function releaseCleared(f: Flight, now: Box) {
  for (const w of heldWords.get(f) ?? []) if (!w.out && w.box && !hits(now, w.box, 10)) release(f, w);
}

/** The return movement, started as soon as the window's rectangle is known. */
function beginReturn(f: Flight, target: Box, revealNow: boolean) {
  if (!f.alive || f.returning) return;
  f.returning = true;
  const page = pageParts();
  const item = document.querySelector<HTMLElement>(`[data-wall-item][data-slug="${f.slug}"]`);
  if (!item) return void fadeOut(f, page);
  item.classList.add('is-away');
  f.restore.push(() => item.classList.remove('is-away'));
  if (revealNow) {
    holdWords(f);
    // The destination's cross-fade lasts 0.26 s; the wall comes in as it goes, not over it.
    showPage(f, page, 300, 120);
  }
  performance.mark('window:return');
  f.target = target;
  f.fly(RETURN, async () => {
    const cardImg = item.querySelector<HTMLImageElement>('.wall__pic img');
    if (cardImg) await decoded(cardImg, 1500);
    if (!f.alive) return;
    item.classList.remove('is-away');
    for (const w of heldWords.get(f) ?? []) release(f, w, 250);
    f.extras = [];
    dissolve(f, 160, () => { if (flight === f) end(); document.dispatchEvent(new CustomEvent('window:returned')); });
  });
  // Words the photograph has passed are released as it goes, from its computed position.
  const watch = () => {
    if (!f.alive || f.arrived) return;
    releaseCleared(f, f.boxAt());
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);
}

/** The homepage has restored its scroll and carousel offset. The wall applies that state on its next
 *  frame, so anything measured is read after layout; a remembered target is already exact. */
function wallReady(f: Flight) {
  if (!f.returning) return void afterLayout(() => returnHome(f));
  if (!heldWords.has(f)) {
    holdWords(f);
    showPage(f, pageParts(), 300);
  }
  if (f.remembered) return;
  afterLayout(() => {
    if (!f.alive || f.arrived) return;
    const pic = document.querySelector(`[data-wall-item][data-slug="${f.slug}"] .wall__pic`);
    if (pic) f.retarget(boxOf(pic));
  });
}

function fadeOut(f: Flight, page: HTMLElement[]) {
  // Restrained fallback: the photograph fades where it is while the homepage returns.
  showPage(f, page, 360);
  dissolve(f, 300, end);
}

/** Without a remembered rectangle: find the window after the homepage is ready, or fade. */
function returnHome(f: Flight) {
  if (!f.alive || f.returning) return;
  const page = pageParts();
  const item = document.querySelector<HTMLElement>(`[data-wall-item][data-slug="${f.slug}"]`);
  const pic = item?.querySelector<HTMLElement>('.wall__pic');
  const card = pic ? boxOf(pic) : null;
  const visible =
    !!card && !!item && card.w > 0 && getComputedStyle(item).visibility !== 'hidden' &&
    card.x > -card.w * 0.25 && card.x + card.w < innerWidth + card.w * 0.25 &&
    card.y > headerHeight() - 4 && card.y + card.h < innerHeight + card.h * 0.25;
  if (!visible || !card) {
    f.returning = true;
    return fadeOut(f, page);
  }
  beginReturn(f, card, true);
}

/* ---------- Router and input hooks ---------- */

function onClick(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[data-window-link]');
  if (!link || link.target === '_blank' || reduce()) return;
  e.preventDefault();
  if (flight) return; // one window at a time
  open(link, e.detail === 0);
}

function onIntent(e: Event) {
  const link = (e.target as Element | null)?.closest?.('a[data-window-link]') as HTMLAnchorElement | null;
  if (link && !reduce()) prefetchSharp(link);
}

function onPrepare(e: Event) {
  const ev = e as Event & { navigationType?: string; to: URL };
  // Any other navigation during a flight ends it cleanly, leaving this page visible.
  if (flight && (flight.kind !== 'open' || ev.to.pathname !== flight.path)) abort();
  if (flight || reduce() || ev.navigationType !== 'traverse' || ev.to.pathname !== '/') return;
  const heroPic = document.querySelector<HTMLElement>('[data-hero-pic]');
  const heroImg = heroPic?.querySelector<HTMLImageElement>('img');
  if (heroPic && heroImg && heroImg.complete && heroImg.naturalWidth) {
    leaveForReturn(heroPic, heroImg);
    if (flight) { withoutViewTransition(); fadeOutgoing(flight, 160); }
  }
}

function onAfterSwap() {
  if (!flight) return;
  if (flight.kind === 'open') {
    if (location.pathname === flight.path) arriveOpen(flight);
    else abort();
  } else if (location.pathname === '/') arriveReturn(flight);
  else abort();
}

/*
 * While the page cross-fades, the browser sends clicks to the document rather than to links. A press
 * during a window flight's cross-fade ends the cross-fade at once and the click is handed to the link
 * or button under the pointer: navigation never waits on the animation.
 */
const gecko = typeof CSS !== 'undefined' && CSS.supports('-moz-appearance', 'none');
let pageFade: { skipTransition?: () => void; finished?: Promise<unknown> } | null = null;
document.addEventListener('astro:before-swap', (e) => {
  if (!flight) return;
  const vt = (e as Event & { viewTransition?: { skipTransition?: () => void; finished?: Promise<unknown>; ready?: Promise<unknown> } }).viewTransition;
  if (!vt) return;
  vt.ready?.catch(() => {});
  // Gecko draws the live photograph inside a view transition with torn and blank frames (Firefox 159,
  // macOS and Linux). There the flight runs without the cross-fade, as in browsers without view
  // transitions: the page changes under the photograph at once.
  if (gecko) return void vt.skipTransition?.();
  pageFade = vt;
  vt.finished?.finally(() => { if (pageFade === vt) pageFade = null; });
});
let pressedAt: { x: number; y: number } | null = null;
window.addEventListener('pointerdown', (e) => {
  if (!pageFade) return;
  pageFade.skipTransition?.();
  pageFade = null;
  pressedAt = { x: e.clientX, y: e.clientY };
}, true);
// The press landed on the document while the cross-fade covered the page, so the click does too:
// hand it to the link or button that is actually under the pointer now.
window.addEventListener('click', (e) => {
  const at = pressedAt;
  pressedAt = null;
  if (!at || e.target !== document.documentElement) return;
  const target = document.elementFromPoint(at.x, at.y)?.closest<HTMLElement>('a[href], button');
  if (!target) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  target.click();
}, true);

document.documentElement.addEventListener('click', onClick);
document.documentElement.addEventListener('pointerover', (e) => { if (fine()) onIntent(e); });
document.documentElement.addEventListener('pointerdown', onIntent);
document.documentElement.addEventListener('focusin', onIntent);
document.addEventListener('astro:before-preparation', onPrepare);
document.addEventListener('astro:after-swap', onAfterSwap);
document.addEventListener('wall:ready', () => {
  if (flight?.kind === 'return' && flight.swapped) wallReady(flight);
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) abort();
});
