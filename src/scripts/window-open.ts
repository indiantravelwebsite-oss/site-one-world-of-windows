/**
 * Opening a window: one photograph travels between the homepage window and the destination hero,
 * forward on click and back on Browser Back.
 *
 * Movement. The photograph is an overlay on <html> (outside the body Astro swaps). It moves by
 * composited transforms only: an outer box scaled to the current rectangle, an inner image counter-
 * scaled so it always shows the cover crop at the photograph's focal point (the same arithmetic as
 * object-fit: cover + object-position), so the crop changes proportion continuously and lands on the
 * hero's exact pixels. No layout or paint per frame, no geometry reads per frame.
 *
 * Forward. The target is measured before navigating, from the destination hero markup built off-screen
 * with the destination's own name and line, so the flight is a single tween with one ease. The page
 * underneath is Astro's own navigation; its view transition cross-fades the subdued wall into the
 * destination page while the photograph (its own view-transition group, animation none) is drawn
 * live above. If the real hero differs from the measurement, or the page scrolls or resizes, the
 * target is blended to the new one over the rest of the flight, so neither position nor speed jumps.
 *
 * Handoffs. The travelling copy is decoded before the original window is hidden. The hero image is
 * decoded before the copy is removed. A sharper file fades in under the same crop when decoded.
 *
 * Back. The hero photograph returns to its window once the homepage has restored its scroll and
 * carousel offset (wall:ready). Text it would pass over (the hero copy, the carousel heading) stays
 * hidden until the photograph has cleared it. Without a visible window, the photograph fades.
 *
 * Ownership. One Flight owns every tween, delayed call and pending image wait; abort() cancels them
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
const HERO_SIZES = '(min-width: 900px) 88rem, 170vw';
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
    this.inner.style.width = `${iw}px`;
    this.inner.style.height = `${iw / this.ratio}px`;
  }

  /** Shows the photograph as an object-fit: cover crop of box B, zoomed by z about B's centre. */
  render(B: Box, z = 1) {
    const sx = B.w / this.T.w, sy = B.h / this.T.h;
    this.el.style.transform = `translate3d(${B.x}px, ${B.y}px, 0) scale(${sx}, ${sy})`;
    const iw = Math.max(B.w, B.h * this.ratio), ih = iw / this.ratio; // cover of B
    let ox = (B.w - iw) * this.fx, oy = (B.h - ih) * this.fy;
    ox = B.w / 2 + z * (ox - B.w / 2);
    oy = B.h / 2 + z * (oy - B.h / 2);
    const k = (iw * z) / parseFloat(this.inner.style.width);
    this.inner.style.transform = `translate3d(${ox / sx}px, ${oy / sy}px, 0) scale(${k / sx}, ${k / sy})`;
  }

  /** A sharper file under the same crop; it fades in once decoded. */
  sharpen(img: HTMLImageElement | null, fade: boolean) {
    if (!img || this.hi) return;
    const hi = img.cloneNode() as HTMLImageElement;
    hi.alt = '';
    hi.style.opacity = fade ? '0' : '1';
    this.hi = hi;
    this.inner.append(hi);
    if (fade) gsap.to(hi, { opacity: 1, duration: 0.2, ease: 'none' });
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
/** The hero's rectangle on the destination page at scroll 0, measured from the same markup off-screen. */
function measureHero(link: HTMLAnchorElement): Box {
  const tpl = document.createElement('div');
  tpl.className = 'dest-measure';
  tpl.setAttribute('aria-hidden', 'true');
  const header = document.createElement('header');
  header.className = 'dest-hero';
  const text = document.createElement('div');
  text.className = 'wrap';
  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = `Destinations · ${link.dataset.destCountry ?? ''}`;
  const h1 = document.createElement('h1');
  h1.textContent = link.dataset.destName ?? '';
  text.append(eyebrow, h1);
  if (link.dataset.destLede) {
    const lede = document.createElement('p');
    lede.className = 'lede';
    lede.textContent = link.dataset.destLede;
    text.append(lede);
  }
  const win = document.createElement('div');
  win.className = 'wrap dest-hero__window';
  win.innerHTML = '<div class="window__frame"><div class="window__pic dest-hero__pic"></div></div>';
  header.append(text, win);
  tpl.append(header);
  document.body.append(tpl);
  const t = tpl.getBoundingClientRect();
  const p = boxOf(tpl.querySelector('.dest-hero__pic')!);
  tpl.remove();
  return { x: p.x, y: headerHeight() + (p.y - t.top), w: p.w, h: p.h };
}

/* ---------- The flight ---------- */

type Kind = 'open' | 'return';
class Flight {
  kind: Kind;
  slug: string;
  path: string;
  photo: Photo;
  tl = gsap.timeline({ paused: true });
  start!: Box;
  target!: Box; // current destination of the movement
  blend: { from: Box; to: Box; p0: number } | null = null;
  z0 = 1;
  p = { t: 0 };
  alive = true;
  swapped = false;
  arrived = false;
  landing = false;
  returning = false;
  keyboard = false;
  restore: Array<() => void> = []; // undoes everything this flight changed on the current page
  extras: gsap.core.Animation[] = [];

  constructor(kind: Kind, slug: string, path: string, photo: Photo) {
    this.kind = kind;
    this.slug = slug;
    this.path = path;
    this.photo = photo;
  }

  /** Destination at progress t, blending smoothly to a corrected target when one arrives. */
  targetAt(t: number): Box {
    if (!this.blend) return this.target;
    const { from, to, p0 } = this.blend;
    return mix(from, to, smooth((t - p0) / Math.max(0.0001, 1 - p0)));
  }
  retarget(to: Box) {
    const now = this.targetAt(this.p.t);
    if (same(now, to)) return;
    this.blend = { from: now, to, p0: this.p.t };
    this.target = to;
  }
  frame() {
    const t = this.p.t;
    this.photo.render(mix(this.start, this.targetAt(t), t), lerp(this.z0, 1, t));
  }
  track<T extends gsap.core.Animation>(a: T): T {
    this.extras.push(a);
    return a;
  }
  /** Interrupted: cancel everything this flight started and leave the current page fully visible. */
  abort() {
    if (!this.alive) return;
    this.alive = false;
    this.tl.kill();
    this.extras.forEach((a) => a.kill());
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

/** Inline styles a flight sets on page elements, cleared if it is interrupted. */
function clearLater(f: Flight, els: Element[], props = 'opacity,transform,visibility') {
  f.restore.push(() => gsap.set(els, { clearProps: props }));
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
  const target = measureHero(link);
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
  f.track(gsap.fromTo(photo.lift, { opacity: 0.9 }, { opacity: 0, duration: 0.3, ease: 'power1.out' }));

  // 4. The wall stays as quiet context; its words step back first.
  const others = [...document.querySelectorAll('[data-wall-item]')].filter((el) => el !== item);
  const words = [...document.querySelectorAll('.wall__copy > *, .wall__head > *, .wall__more')];
  clearLater(f, [...others, ...words], 'opacity');
  f.track(gsap.to(others, { opacity: 0.4, duration: 0.3, ease: 'power1.out' }));
  f.track(gsap.to(words, { opacity: 0, duration: 0.2, ease: 'power1.out' }));

  // 5. One movement, one ease. Words and the rest of the page are scheduled when the page arrives.
  performance.mark('window:fly');
  f.tl.to(f.p, { t: 1, duration: TRAVEL, ease: FLIGHT_EASE, onUpdate: () => f.frame() }, 0);
  f.tl.call(() => { f.arrived = true; if (f.swapped) land(f); }, [], TRAVEL);
  f.tl.play();

  // Scrolling or resizing mid-flight moves the hero; follow it without a jump.
  const follow = () => {
    if (!f.alive || !f.swapped) return;
    const hero = document.querySelector(`[data-hero-pic="${f.slug}"]`);
    if (hero) f.retarget(boxOf(hero));
  };
  const unfollow = () => { window.removeEventListener('scroll', follow); window.removeEventListener('resize', follow); };
  window.addEventListener('scroll', follow, { passive: true });
  window.addEventListener('resize', follow);
  f.restore.push(unfollow);
  f.tl.call(unfollow, [], TRAVEL + 0.01);

  navigate(link.href);
}

/** On the destination page, at the swap: the page is present but quiet; words arrive in the latter part. */
function arriveOpen(f: Flight) {
  f.swapped = true;
  document.documentElement.setAttribute('data-window-flight', 'open');
  document.documentElement.classList.add('is-window-landing');
  const heroPic = document.querySelector<HTMLElement>(`[data-hero-pic="${f.slug}"]`);
  const heroImg = heroPic?.querySelector<HTMLImageElement>('img');
  const text = [...document.querySelectorAll('.dest-hero > .wrap:first-child > *')];
  const rest = [...document.querySelectorAll('.dest-hero__window .window__label, main > article > section, .site-footer')];
  clearLater(f, [...text, ...rest, ...(heroImg ? [heroImg] : [])]);
  f.restore.push(() => document.documentElement.classList.remove('is-window-landing'));
  if (!heroPic || !heroImg) {
    f.track(gsap.to(f.photo.el, { opacity: 0, duration: 0.25, onComplete: end }));
    return;
  }
  heroImg.style.opacity = '0';
  gsap.set(text, { opacity: 0, y: 12 });
  gsap.set(rest, { opacity: 0 });
  // The real hero, measured once; normally identical to the off-screen measurement.
  f.retarget(boxOf(heroPic));
  // Words begin in the latter part of the movement, or at once if the page arrived late.
  const now = f.tl.time();
  // Words begin once the wall's cross-fade (0.34 s from the swap) is about three-quarters done, so the
  // two compositions never show at full strength together and the paper is never empty for long.
  f.tl.to(text, { opacity: 1, y: 0, duration: 0.42, stagger: 0.06, ease: 'power2.out', clearProps: 'opacity,transform' }, Math.max(now + 0.16, TRAVEL * 0.3));
  f.tl.to(rest, { opacity: 1, duration: 0.45, ease: 'none', clearProps: 'opacity' }, Math.max(now + 0.1, TRAVEL * 0.62));
  if (f.arrived) land(f);
}

/** The photograph has reached the hero: hand over to the real image once it is decoded. */
async function land(f: Flight) {
  if (!f.alive || f.landing) return;
  f.landing = true;
  document.documentElement.classList.remove('is-window-landing'); // the hero's rule and matte arrive
  const heroImg = document.querySelector<HTMLImageElement>(`[data-hero-pic="${f.slug}"] img`);
  if (heroImg) await decoded(heroImg, 3000);
  if (!f.alive) return;
  if (heroImg) heroImg.style.opacity = '';
  if (f.keyboard) document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
  // The real hero is in place beneath; dissolve the copy rather than drop it in one frame, so the
  // last sub-pixel resampling difference between the two never shows as a flicker.
  f.track(gsap.to(f.photo.el, { opacity: 0, duration: 0.16, ease: 'none', onComplete: () => { if (flight === f) end(); } }));
}

/* ---------- Back ---------- */

function leaveForReturn(heroPic: HTMLElement, heroImg: HTMLImageElement) {
  const box = boxOf(heroPic);
  if (!(box.y + box.h > 60 && box.y < innerHeight)) return; // hero scrolled away: plain return
  const photo = new Photo(heroImg.currentSrc || heroImg.src, ratioOf(heroImg), focalOf(heroImg), box);
  photo.render(box);
  photo.mount();
  heroImg.style.visibility = 'hidden';
  const f = new Flight('return', heroPic.dataset.heroPic!, '/', photo);
  f.start = box;
  f.target = box;
  f.restore.push(() => { heroImg.style.visibility = ''; });
  flight = f;
}

function arriveReturn(f: Flight) {
  f.swapped = true;
  document.documentElement.setAttribute('data-window-flight', 'return');
  const page = [...document.querySelectorAll('main, .site-footer')];
  let info: ReturnInfo | null = null;
  try { info = JSON.parse(sessionStorage.getItem(RETURN_KEY) || 'null'); } catch {}
  // The window's rectangle is known exactly when the viewport and the restored scroll match the moment
  // of the click: the return can start now, without waiting for the homepage to rebuild.
  const known = !!info && info.slug === f.slug && info.vw === innerWidth && info.vh === innerHeight && Math.abs(scrollY - info.y) < 2;
  if (known && info!.rest && info!.y < 2) {
    // Wall at rest: the CSS wall already is the final picture. Show it now; build the wall after landing.
    document.documentElement.dataset.wallDefer = '1';
    f.restore.push(() => document.dispatchEvent(new CustomEvent('window:returned')));
    beginReturn(f, info!.box, true);
    return;
  }
  // Otherwise the homepage appears once its scroll and carousel offset are restored (wall:ready).
  gsap.set(page, { opacity: 0 });
  clearLater(f, page, 'opacity');
  if (known) beginReturn(f, info!.box, false);
  // If the wall never reports ready, return anyway rather than hang.
  else f.track(gsap.delayedCall(0.6, () => f.alive && returnHome(f)));
}

type Held = { el: Element; box: Box; out: boolean };
const heldWords = new WeakMap<Flight, Held[]>();

/** Words the photograph will pass over stay hidden until it has cleared them. */
function holdWords(f: Flight) {
  const words = [...document.querySelectorAll('.wall__copy > *, .wall__head > *')]
    .map((el) => ({ el, box: boxOf(el), out: false }))
    .filter((w) => w.box.w > 0 && w.box.h > 0);
  words.forEach((w) => gsap.set(w.el, { opacity: 0 }));
  clearLater(f, words.map((w) => w.el), 'opacity');
  heldWords.set(f, words);
}
function releaseCleared(f: Flight, now: Box) {
  for (const w of heldWords.get(f) ?? []) {
    if (w.out || hits(now, w.box, 10)) continue;
    w.out = true;
    f.track(gsap.to(w.el, { opacity: 1, duration: 0.3, ease: 'power1.out', clearProps: 'opacity' }));
  }
}

/** The return movement, started as soon as the window's rectangle is known. */
function beginReturn(f: Flight, target: Box, revealNow: boolean) {
  if (!f.alive || f.returning) return;
  f.returning = true;
  const page = [...document.querySelectorAll('main, .site-footer')];
  const item = document.querySelector<HTMLElement>(`[data-wall-item][data-slug="${f.slug}"]`);
  if (!item) return void fadeOut(f, page);
  item.classList.add('is-away');
  f.restore.push(() => item.classList.remove('is-away'));
  if (revealNow) {
    holdWords(f);
    // The destination's cross-fade lasts 0.26 s; the wall comes in as it goes, not over it.
    f.track(gsap.fromTo(page, { opacity: 0 }, { opacity: 1, duration: 0.3, delay: 0.12, ease: 'power1.out', clearProps: 'opacity' }));
  }
  performance.mark('window:return');
  f.target = target;
  f.p.t = 0;
  f.tl.to(f.p, {
    t: 1, duration: RETURN, ease: FLIGHT_EASE,
    onUpdate: () => { f.frame(); releaseCleared(f, mix(f.start, f.targetAt(f.p.t), f.p.t)); },
  }, 0);
  f.tl.call(async () => {
    const cardImg = item.querySelector<HTMLImageElement>('.wall__pic img');
    if (cardImg) await decoded(cardImg, 1500);
    if (!f.alive) return;
    item.classList.remove('is-away');
    for (const w of heldWords.get(f) ?? []) if (!w.out) gsap.to(w.el, { opacity: 1, duration: 0.25, clearProps: 'opacity' });
    f.track(gsap.to(f.photo.el, {
      opacity: 0, duration: 0.16, ease: 'none',
      onComplete: () => { if (flight === f) end(); document.dispatchEvent(new CustomEvent('window:returned')); },
    }));
  }, [], RETURN);
  f.tl.play();
}

/** The homepage has restored scroll and carousel offset: correct the target if needed and show it. */
function wallReady(f: Flight) {
  if (!f.returning) return returnHome(f);
  const pic = document.querySelector(`[data-wall-item][data-slug="${f.slug}"] .wall__pic`);
  if (pic) f.retarget(boxOf(pic));
  if (!heldWords.has(f)) {
    holdWords(f);
    const page = [...document.querySelectorAll('main, .site-footer')];
    f.track(gsap.to(page, { opacity: 1, duration: 0.3, ease: 'power1.out', clearProps: 'opacity' }));
  }
}

function fadeOut(f: Flight, page: Element[]) {
  // Restrained fallback: the photograph fades where it is while the homepage returns.
  f.track(gsap.to(page, { opacity: 1, duration: 0.36, ease: 'power1.out', clearProps: 'opacity' }));
  f.track(gsap.to(f.photo.el, { opacity: 0, duration: 0.3, ease: 'power1.out', onComplete: end }));
}

/** Without a remembered rectangle: find the window after the homepage is ready, or fade. */
function returnHome(f: Flight) {
  if (!f.alive || f.returning) return;
  const page = [...document.querySelectorAll('main, .site-footer')];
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
  if (heroPic && heroImg && heroImg.complete && heroImg.naturalWidth) leaveForReturn(heroPic, heroImg);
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
