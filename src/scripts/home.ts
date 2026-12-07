/**
 * Homepage below the wall: the kinds index as tabs (links to /experiences without JavaScript), the
 * closing action that follows the visitor's selection and draft, and the lane line drawn once.
 * Everything is set up on astro:page-load and released on astro:before-swap; nothing reads layout on
 * scroll, and nothing here runs during a window flight.
 */
import { syncTripUI, tripItems, tripGroups } from './trip';
import { hasDraft } from './draft';
import { reducedMotion } from './announce';

let cleanup: (() => void)[] = [];

function kinds() {
  const root = document.querySelector<HTMLElement>('[data-kinds]');
  const list = root?.querySelector<HTMLElement>('[data-kind-tabs]');
  const panel = root?.querySelector<HTMLElement>('[data-kind-panel]');
  if (!root || !list || !panel) return;
  const tabs = [...list.querySelectorAll<HTMLAnchorElement>('[data-kind]')];
  // The first kind is live markup; keep a template of it so it can be shown again.
  const firstKey = tabs[0].dataset.kind!;
  if (!root.querySelector(`template[data-kind-template="${firstKey}"]`)) {
    const t = document.createElement('template');
    t.dataset.kindTemplate = firstKey;
    t.innerHTML = panel.innerHTML;
    root.append(t);
  }
  const vertical = window.matchMedia('(min-width: 1100px)');
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'Kinds of activity');
  const setOrientation = () => list.setAttribute('aria-orientation', vertical.matches ? 'vertical' : 'horizontal');
  setOrientation();
  vertical.addEventListener('change', setOrientation);
  cleanup.push(() => vertical.removeEventListener('change', setOrientation));
  list.querySelectorAll('li').forEach((li) => li.setAttribute('role', 'presentation'));
  panel.setAttribute('role', 'tabpanel');
  let current = firstKey;
  tabs.forEach((t) => {
    const on = t.dataset.kind === current;
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-controls', 'kind-panel');
    t.setAttribute('aria-selected', String(on));
    t.removeAttribute('aria-current');
    t.tabIndex = on ? 0 : -1;
  });

  let swapping: Animation[] = [];
  async function select(key: string) {
    if (key === current) return;
    current = key;
    tabs.forEach((t) => {
      const on = t.dataset.kind === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panel!.setAttribute('aria-labelledby', `kind-tab-${key}`);
    // The tab answers at once; the rows change when the new ones are ready, never through a blank panel.
    let tpl = root!.querySelector<HTMLTemplateElement>(`template[data-kind-template="${key}"]`);
    if (!tpl) {
      panel!.setAttribute('aria-busy', 'true');
      panel!.classList.add('is-waiting');
      const ok = await loadKinds();
      panel!.removeAttribute('aria-busy');
      panel!.classList.remove('is-waiting');
      if (!ok) { location.assign(`/experiences?theme=${key}`); return; }
      if (current !== key) return;
      tpl = root!.querySelector<HTMLTemplateElement>(`template[data-kind-template="${key}"]`);
      if (!tpl) return;
    }
    swapping.forEach((a) => a.cancel());
    swapping = [];
    const motion = !reducedMotion();
    if (motion && panel!.firstElementChild) {
      const out = panel!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 100, easing: 'ease-in', fill: 'forwards' });
      swapping.push(out);
      await out.finished.catch(() => {});
      if (current !== key) return;
    }
    panel!.replaceChildren(tpl.content.cloneNode(true));
    swapping.forEach((a) => a.cancel());
    swapping = [];
    syncTripUI();
    if (motion) {
      panel!.querySelectorAll<HTMLElement>('.kpanel__blurb, .kpick, .kpanel__all').forEach((el, i) => {
        swapping.push(el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: i * 40, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }));
      });
    }
  }

  // The other kinds are a small partial, fetched once the page is idle or the tabs are first used.
  let loading: Promise<boolean> | null = null;
  function loadKinds() {
    loading ??= fetch('/home-kinds').then((r) => (r.ok ? r.text() : Promise.reject())).then((html) => {
      if (!document.contains(root)) return false;
      const box = document.createElement('div');
      box.innerHTML = html;
      box.querySelectorAll('template[data-kind-template]').forEach((t) => root!.append(t));
      return true;
    }).catch(() => { loading = null; return false; });
    return loading;
  }
  const ric = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 1200));
  const idle = ric(() => void loadKinds(), { timeout: 4000 } as IdleRequestOptions) as number;
  const warm = () => void loadKinds();
  list.addEventListener('pointerenter', warm, { once: true });
  list.addEventListener('focusin', warm, { once: true });
  cleanup.push(() => { (window.cancelIdleCallback ?? window.clearTimeout)(idle); list.removeEventListener('pointerenter', warm); list.removeEventListener('focusin', warm); });

  const onClick = (e: MouseEvent) => {
    const tab = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-kind]');
    if (!tab || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    void select(tab.dataset.kind!);
  };
  const onKey = (e: KeyboardEvent) => {
    const tab = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-kind]');
    if (!tab) return;
    const i = tabs.indexOf(tab);
    const next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) {
      if (e.key === ' ' ) { e.preventDefault(); void select(tab.dataset.kind!); }
      return;
    }
    e.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length];
    target.focus();
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    void select(target.dataset.kind!);
  };
  list.addEventListener('click', onClick);
  list.addEventListener('keydown', onKey);
  cleanup.push(() => { list.removeEventListener('click', onClick); list.removeEventListener('keydown', onKey); swapping.forEach((a) => a.cancel()); });
}

function closing() {
  const state = document.querySelector<HTMLElement>('[data-closing-state]');
  if (!state) return;
  const n = tripItems().length;
  const places = tripGroups().length;
  const draft = n > 0 && hasDraft();
  state.hidden = n === 0;
  state.textContent = n ? `Your trip: ${n} ${n === 1 ? 'activity' : 'activities'} in ${places} ${places === 1 ? 'place' : 'places'}${draft ? ', with details started' : ''}.` : '';
  document.querySelectorAll<HTMLElement>('[data-closing]').forEach((el) => {
    const k = el.dataset.closing;
    el.hidden = !(k === 'draft' ? draft : k === 'trip' ? n > 0 && !draft : n === 0);
  });
}

function lanes() {
  const el = document.querySelector<HTMLElement>('[data-lanes]');
  if (!el) return;
  if (reducedMotion() || !('IntersectionObserver' in window)) { el.classList.add('is-drawn'); return; }
  el.dataset.anim = '1';
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { el.classList.add('is-drawn'); io.disconnect(); }
  }, { rootMargin: '0px 0px -25% 0px' });
  io.observe(el.querySelector('.lanes__map') ?? el);
  cleanup.push(() => io.disconnect());
}

document.addEventListener('astro:page-load', () => {
  if (!document.querySelector('[data-kinds]')) return;
  kinds();
  closing();
  lanes();
  const onTrip = () => closing();
  window.addEventListener('trip:change', onTrip);
  cleanup.push(() => window.removeEventListener('trip:change', onTrip));
});
document.addEventListener('astro:before-swap', () => { cleanup.forEach((f) => f()); cleanup = []; });
