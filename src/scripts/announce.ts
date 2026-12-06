/** One polite live region for the whole site (in Base.astro), so status messages never pile up. */
let timer = 0;
export function announce(message: string) {
  const el = document.querySelector<HTMLElement>('[data-announce]');
  if (!el) return;
  el.textContent = '';
  window.clearTimeout(timer);
  // A new text node in a later task is read even when the message repeats.
  timer = window.setTimeout(() => { el.textContent = message; }, 60);
}
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
