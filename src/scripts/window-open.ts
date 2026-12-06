/**
 * Opening a window: the selected photograph travels from its window on the homepage into the
 * hero of its destination page, and back again on Browser Back when its window is in view.
 *
 * The photograph is a measured overlay on <html>, which Astro's client router leaves in place
 * when it swaps the body. Navigation is Astro's own (navigate()), so the result is the real page,
 * URL and history entry; only the router's cross-fade is skipped for these navigations.
 *
 * Forward:
 *   click   the window is acknowledged and lifts; the rest of the page recedes to paper;
 *           navigation starts at once
 *   fetch   the photograph holds; if the page is slow it drifts toward where the hero will be
 *   swap    the hero is measured; the photograph travels to it, re-measured every frame, while
 *           the breadcrumb, title and line arrive; the real hero image replaces the overlay
 *           once decoded (same file, same cover crop, so the hand-off is invisible)
 * Back:
 *   the hero photograph returns to its window if that window is on screen after the homepage
 *   restores its scroll and carousel offset; otherwise it fades while the homepage fades in.
 *
 * Not taken over: modified clicks, non-primary buttons, reduced motion, browsers without the
 * client router. Those follow the link normally.
 */
import gsap from 'gsap';
import { navigate } from 'astro:transitions/client';

type Box = { x: number; y: number; w: number; h: number };

const HERO_SIZES = '(min-width: 900px) 88rem, 170vw';
/** Seconds for the photograph to travel from its window to the hero. */
const TRAVEL = 0.72;
const HERO_KEY = 'site1.window.hero';
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = () => window.matchMedia('(max-width: 899px)').matches;
const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: Box, b: Box, t: number): Box => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });

type Flight = {
  kind: 'open' | 'return';
  slug: string;
  path: string;
  overlay: HTMLElement;
  box: Box;
  keyboard: boolean;
  drift?: gsap.core.Tween;
  settled?: boolean;
  returning?: boolean;
};
let flight: Flight | null = null;

function place(overlay: HTMLElement, b: Box) {
  overlay.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
  overlay.style.width = `${b.w}px`;
  overlay.style.height = `${b.h}px`;
}

function makeOverlay(img: HTMLImageElement, box: Box, hiSrcset?: string): HTMLElement {
  const overlay = document.createElement('div');
  overlay.className = 'window-flight';
  overlay.setAttribute('aria-hidden', 'true');
  const base = new Image();
  base.alt = '';
  base.src = img.currentSrc || img.src;
  base.style.objectPosition = img.style.objectPosition;
  overlay.append(base);
  if (hiSrcset) {
    // The hero's own resolution, so the enlarged photograph never looks soft. Same URL as the
    // hero will request, so the hero finds it in the cache.
    const hi = new Image();
    hi.alt = '';
    hi.sizes = HERO_SIZES;
    hi.srcset = hiSrcset;
    hi.style.objectPosition = img.style.objectPosition;
    hi.style.opacity = '0';
    hi.decoding = 'async';
    overlay.append(hi);
    hi.decode().then(() => gsap.to(hi, { opacity: 1, duration: 0.2, ease: 'none' })).catch(() => {});
  }
  place(overlay, box);
  document.documentElement.append(overlay);
  return overlay;
}

/** Where the hero will be, before the destination page exists: last measured, else estimated. */
function predictedHero(): Box {
  try {
    const saved = JSON.parse(sessionStorage.getItem(HERO_KEY) || 'null');
    if (saved && saved.vw === innerWidth && saved.vh === innerHeight) return saved.box;
  } catch {}
  const gutter = Math.min(Math.max(16, innerWidth * 0.04), 48);
  const w = Math.min(innerWidth - 2 * gutter, 1408) - 14;
  const x = (innerWidth - w) / 2;
  return phone() ? { x, y: 260, w, h: (w * 5) / 4 } : { x, y: 323, w, h: (w * 9) / 21 };
}

function heroTextTargets(): Element[] {
  return [...document.querySelectorAll('.dest-hero .wrap:first-child > *')];
}
function pageRest(): Element[] {
  return [...document.querySelectorAll('.dest-hero__window .window__label, main > article > section, .site-footer')];
}

function endFlight() {
  if (!flight) return;
  flight.drift?.kill();
  flight.overlay.remove();
  document.documentElement.classList.remove('is-window-landing');
  flight = null;
}

/* ---------- Forward: open the window ---------- */

function onClick(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[data-window-link]');
  if (!link || link.target === '_blank' || reduce()) return;
  e.preventDefault();
  if (flight) return; // a window is already opening; one at a time
  const item = link.closest<HTMLElement>('[data-wall-item]');
  const pic = link.querySelector<HTMLElement>('.wall__pic');
  const img = link.querySelector<HTMLImageElement>('img');
  if (!item || !pic || !img) return void navigate(link.href);

  const ext = (img.currentSrc.match(/\.(avif|webp|jpg)(\?|$)/) || [])[1] || 'jpg';
  const source = link.querySelector<HTMLSourceElement>(`source[type="image/${ext === 'jpg' ? 'jpeg' : ext}"]`);
  const hiSrcset = source?.srcset || img.srcset;
  const start = boxOf(pic);
  const overlay = makeOverlay(img, start, hiSrcset);
  // Match the hover drift inside the crop, so the photograph does not jump as it is lifted out.
  const drift = new DOMMatrix(getComputedStyle(img).transform).a || 1;
  if (drift !== 1) gsap.fromTo(overlay.querySelectorAll('img'), { scale: drift }, { scale: 1, duration: 0.6, ease: 'power2.out' });

  flight = { kind: 'open', slug: link.dataset.windowLink!, path: new URL(link.href).pathname, overlay, box: start, keyboard: e.detail === 0 };
  item.classList.add('is-away');

  // Acknowledge: the photograph comes forward; everything else recedes to paper.
  overlay.style.transformOrigin = '50% 50%';
  gsap.fromTo(overlay, { scale: 1 }, { scale: 1.02, duration: 0.14, ease: 'power2.out' });
  gsap.to(['main', '.site-footer'], { opacity: 0, duration: 0.28, ease: 'power1.out' });

  // The photograph sets off at once toward where the hero will be. When the page arrives, the
  // landing bends the same movement onto the measured hero; if the page is slow, the photograph
  // reaches the predicted place and waits there instead of freezing at its start.
  const f = flight;
  const target = predictedHero();
  const p = { t: 0 };
  f.drift = gsap.to(p, {
    t: 1, duration: TRAVEL, delay: 0.08, ease: 'power3.inOut',
    onUpdate: () => {
      f.box = mix(start, target, p.t);
      place(f.overlay, f.box);
      f.overlay.style.scale = String(lerp(1.02, 1, p.t));
    },
  });

  navigate(link.href);
}

/** On the destination page: land the photograph on the hero and bring the page in with it. */
function land(f: Flight) {
  const heroPic = document.querySelector<HTMLElement>(`[data-hero-pic="${f.slug}"]`);
  const heroImg = heroPic?.querySelector<HTMLImageElement>('img');
  const text = heroTextTargets();
  const rest = pageRest();
  if (!heroPic || !heroImg) {
    gsap.to(f.overlay, { opacity: 0, duration: 0.25, onComplete: endFlight });
    return;
  }
  // Continue the movement already under way: only the remaining part of the journey is left.
  const done = f.drift ? f.drift.progress() : 1;
  f.drift?.kill();
  f.settled = true;
  const from = { ...f.box };
  const fromScale = Number(f.overlay.style.scale) || 1;
  const p = { t: 0 };
  const travel = done < 1 ? Math.max(0.3, TRAVEL * (1 - done) + 0.08) : 0.42;
  const tl = gsap.timeline();
  tl.to(p, {
    t: 1, duration: travel, ease: done < 1 ? 'power2.out' : 'power2.inOut',
    onUpdate: () => {
      // The hero is measured every frame, so scrolling or resizing mid-flight still lands true.
      f.box = mix(from, boxOf(heroPic), p.t);
      place(f.overlay, f.box);
      f.overlay.style.scale = String(lerp(fromScale, 1, p.t));
    },
  }, 0);
  tl.to(text, { opacity: 1, y: 0, duration: 0.42, stagger: 0.06, ease: 'power2.out' }, Math.max(0, travel - 0.42));
  tl.to(rest, { opacity: 1, duration: 0.4, ease: 'none' }, travel * 0.8);
  tl.add(async () => {
    document.documentElement.classList.remove('is-window-landing'); // the rule and matte arrive
    // Hand over to the real hero once its image is ready; until then the overlay stays.
    const ready = heroImg.complete && heroImg.naturalWidth ? heroImg.decode().catch(() => {}) : new Promise((r) => {
      heroImg.addEventListener('load', r, { once: true });
      heroImg.addEventListener('error', r, { once: true });
      window.setTimeout(r, 2500);
    });
    await ready;
    heroImg.style.opacity = '';
    gsap.set([...text, ...rest], { clearProps: 'opacity,transform' });
    try {
      sessionStorage.setItem(HERO_KEY, JSON.stringify({ vw: innerWidth, vh: innerHeight, box: boxOf(heroPic) }));
    } catch {}
    if (f.keyboard) document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
    endFlight();
  }, travel);
}

/* ---------- Back: return the photograph to its window ---------- */

function onPrepare(e: Event) {
  const ev = e as Event & { navigationType?: string; direction?: string; to: URL };
  // A new navigation during a flight (Back mid-transition, another link) ends the flight cleanly.
  if (flight && ev.to.pathname !== flight.path) {
    gsap.set(['main', '.site-footer'], { clearProps: 'opacity' });
    endFlight();
  }
  if (flight || reduce() || ev.navigationType !== 'traverse' || ev.to.pathname !== '/') return;
  const heroPic = document.querySelector<HTMLElement>('[data-hero-pic]');
  const heroImg = heroPic?.querySelector<HTMLImageElement>('img');
  if (!heroPic || !heroImg) return;
  const box = boxOf(heroPic);
  const onScreen = box.y + box.h > 60 && box.y < innerHeight;
  const overlay = makeOverlay(heroImg, box);
  if (!onScreen) overlay.style.opacity = '0';
  flight = { kind: 'return', slug: heroPic.dataset.heroPic!, path: '/', overlay, box, keyboard: false };
  heroImg.style.visibility = 'hidden';
  gsap.to(['main', '.site-footer'], { opacity: 0, duration: 0.22, ease: 'power1.out' });
}

function returnHome(f: Flight) {
  if (f.returning) return;
  f.returning = true;
  const item = document.querySelector<HTMLElement>(`[data-wall-item][data-slug="${f.slug}"]`);
  const pic = item?.querySelector<HTMLElement>('.wall__pic');
  const page = ['main', '.site-footer'];
  const target = pic ? boxOf(pic) : null;
  const visible =
    !!target && target.w > 0 && getComputedStyle(item!).visibility !== 'hidden' &&
    target.x > -target.w * 0.25 && target.x + target.w < innerWidth + target.w * 0.25 &&
    target.y > 40 && target.y + target.h < innerHeight + target.h * 0.25;
  if (!visible || f.overlay.style.opacity === '0') {
    gsap.to(f.overlay, { opacity: 0, duration: 0.25, ease: 'power1.out', onComplete: endFlight });
    gsap.fromTo(page, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power1.out', clearProps: 'opacity' });
    return;
  }
  item!.classList.add('is-away');
  const from = { ...f.box };
  const p = { t: 0 };
  gsap.fromTo(page, { opacity: 0 }, { opacity: 1, duration: 0.4, delay: 0.12, ease: 'power1.out', clearProps: 'opacity' });
  gsap.to(p, {
    t: 1, duration: 0.6, ease: 'power3.inOut',
    onUpdate: () => { f.box = mix(from, boxOf(pic!), p.t); place(f.overlay, f.box); },
    onComplete: () => { item!.classList.remove('is-away'); endFlight(); },
  });
}

/* ---------- Router hooks ---------- */

function onBeforeSwap(e: Event) {
  if (!flight) return;
  const vt = (e as Event & { viewTransition?: { ready?: Promise<unknown>; skipTransition?: () => void } }).viewTransition;
  vt?.ready?.catch(() => {});
  vt?.skipTransition?.(); // the photograph is the transition; no page cross-fade
}

function onAfterSwap() {
  if (!flight) return;
  if (flight.kind === 'open') {
    // Before the first paint of the new page: the hero waits for the photograph, the words for it too.
    document.documentElement.classList.add('is-window-landing');
    const heroImg = document.querySelector<HTMLImageElement>(`[data-hero-pic="${flight.slug}"] img`);
    if (heroImg) heroImg.style.opacity = '0';
    gsap.set(heroTextTargets(), { opacity: 0, y: 16 });
    gsap.set(pageRest(), { opacity: 0 });
    // Land from the swap itself, not from page-load, which waits for scripts and leaves a pause.
    const f = flight;
    if (location.pathname === f.path) requestAnimationFrame(() => flight === f && !f.settled && land(f));
  } else {
    gsap.set(['main', '.site-footer'], { opacity: 0 });
  }
}

function onPageLoad() {
  if (flight?.kind === 'open' && location.pathname !== flight.path) endFlight();
  // The homepage normally signals wall:ready; if it never does, return anyway rather than hang.
  const f = flight;
  if (f?.kind === 'return') window.setTimeout(() => flight === f && returnHome(f), 300);
}

document.documentElement.addEventListener('click', onClick);
document.addEventListener('astro:before-preparation', onPrepare);
document.addEventListener('astro:before-swap', onBeforeSwap);
document.addEventListener('astro:after-swap', onAfterSwap);
document.addEventListener('astro:page-load', onPageLoad);
document.addEventListener('wall:ready', () => {
  if (flight?.kind === 'return') returnHome(flight);
});
// Bfcache restores or full reloads never carry a flight over.
window.addEventListener('pageshow', (e) => {
  if (e.persisted && flight) endFlight();
});
