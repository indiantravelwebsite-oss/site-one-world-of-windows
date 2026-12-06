/**
 * Lower-page reveals. The observer's first report says which elements are already on screen (shown
 * at once, never animated: this covers Back restoring a scroll position) and which are below; only
 * the latter fade in when they arrive. No layout is read here, so nothing is added to the wall's or
 * the window flight's critical path. Reduced motion: everything is simply present.
 */
import { reducedMotion } from './announce';

let io: IntersectionObserver | null = null;

function setup() {
  io?.disconnect();
  io = null;
  const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
  if (!els.length) return;
  if (reducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const seen = new WeakSet<Element>();
  const obs = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const el = en.target as HTMLElement;
      if (!seen.has(el)) {
        seen.add(el);
        if (en.isIntersecting) { el.classList.add('is-in'); obs.unobserve(el); }
        else el.classList.add('is-pending');
        continue;
      }
      if (en.isIntersecting) { el.classList.add('is-in'); obs.unobserve(el); }
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  els.forEach((el) => obs.observe(el));
  io = obs;
}

document.addEventListener('astro:page-load', setup);
document.addEventListener('astro:before-swap', () => { io?.disconnect(); io = null; });
