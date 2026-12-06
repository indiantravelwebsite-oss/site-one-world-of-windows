/**
 * The working trip sheet: a live record of the visitor's selection (and, in the builder, their
 * answers). Rendered from the device's stored selection, so it is right on the first frame after
 * any navigation; rows are keyed so an added or removed activity is inserted or closed in place.
 */
import { tripGroups, tripItems, type TripItem } from './trip';
import { catalogueImage, priceLabel, countryAfter } from '../lib/activity';
import { reducedMotion } from './announce';

export type SheetMode = 'home' | 'aside' | 'builder';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const titleCase = (slug: string) => slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

function rowHtml(i: TripItem, mode: SheetMode) {
  const [w, h] = mode === 'home' ? [240, 180] : [144, 108];
  const src = catalogueImage(i.img, w, h);
  const p = priceLabel(i.price, i.currency);
  const price = mode === 'aside' ? '' : `<span class="sheet__price">${esc(p.text)}${p.listed ? ' <span class="ti__ind">indicative</span>' : ''}</span>`;
  return `<div class="sheet__thumb">${src ? `<img src="${esc(src)}" alt="" width="${w / 2}" height="${h / 2}" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}</div>
    <div class="sheet__what"><span class="sheet__name">${esc(i.name)}</span>${price}</div>`;
}

/** Reconciles keyed children: keeps existing nodes, opens new ones and closes removed ones in place. */
function reconcile(parent: HTMLElement, keys: string[], make: (key: string) => HTMLElement, update: (el: HTMLElement, key: string) => void, animate: boolean) {
  const existing = new Map<string, HTMLElement>();
  parent.querySelectorAll<HTMLElement>(':scope > [data-key]').forEach((el) => existing.set(el.dataset.key!, el));
  let prev: HTMLElement | null = null;
  for (const key of keys) {
    let el = existing.get(key);
    if (el && el.classList.contains('is-leaving')) { el.classList.remove('is-leaving'); }
    if (!el) {
      el = make(key);
      el.dataset.key = key;
      if (animate) {
        el.classList.add('is-entering');
        requestAnimationFrame(() => requestAnimationFrame(() => el!.classList.remove('is-entering')));
      }
    } else {
      update(el, key);
    }
    existing.delete(key);
    const after: ChildNode | null = prev ? prev.nextSibling : parent.firstChild;
    if (after !== el) parent.insertBefore(el, after);
    prev = el;
  }
  for (const el of existing.values()) {
    if (!animate) { el.remove(); continue; }
    if (el.classList.contains('is-leaving')) continue;
    el.classList.add('is-leaving');
    window.setTimeout(() => { if (el.classList.contains('is-leaving')) el.remove(); }, 240);
  }
}

export function renderSheet(root: HTMLElement, opts: { animate?: boolean } = {}) {
  const mode = (root.dataset.sheet as SheetMode) ?? 'aside';
  const groups = tripGroups();
  const n = tripItems().length;
  const animate = !!opts.animate && !reducedMotion();
  root.dataset.count = String(n);
  root.querySelectorAll<HTMLElement>('[data-sheet-count]').forEach((el) => { el.textContent = n === 0 ? 'Nothing chosen yet' : `${n} ${n === 1 ? 'activity' : 'activities'} · ${groups.length} ${groups.length === 1 ? 'place' : 'places'}`; });
  root.querySelectorAll<HTMLElement>('[data-sheet-empty]').forEach((el) => { el.hidden = n > 0; });
  root.querySelectorAll<HTMLElement>('[data-sheet-filled]').forEach((el) => { el.hidden = n === 0; });
  const list = root.querySelector<HTMLElement>('[data-sheet-groups]');
  if (!list) return;
  reconcile(list, groups.map((g) => g.slug), (slug) => {
    const g = groups.find((x) => x.slug === slug)!;
    const el = document.createElement('section');
    el.className = 'sheet__group';
    const first = g.items[0];
    el.innerHTML = `<div class="sheet__clip"><h3 class="sheet__place"><span>${esc(first?.dest ?? titleCase(slug))}</span>${countryAfter(first?.dest, first?.country) ? `<span class="sheet__country">${esc(countryAfter(first?.dest, first?.country))}</span>` : ''}</h3><ul class="sheet__rows" role="list"></ul></div>`;
    fillRows(el, g.items, mode, false);
    return el;
  }, (el, slug) => {
    const g = groups.find((x) => x.slug === slug)!;
    fillRows(el, g.items, mode, animate);
  }, animate);
}

function fillRows(group: HTMLElement, items: TripItem[], mode: SheetMode, animate: boolean) {
  const ul = group.querySelector<HTMLElement>('.sheet__rows')!;
  reconcile(ul, items.map((i) => i.id), (id) => {
    const li = document.createElement('li');
    li.className = 'sheet__row';
    li.innerHTML = `<div class="sheet__clip">${rowHtml(items.find((i) => i.id === id)!, mode)}</div>`;
    return li;
  }, (li, id) => {
    const i = items.find((x) => x.id === id)!;
    const name = li.querySelector('.sheet__name');
    if (name && name.textContent !== i.name) name.textContent = i.name;
  }, animate);
}

/** Every [data-sheet] on the page, rendered now. */
export function renderSheets(animate = false) {
  document.querySelectorAll<HTMLElement>('[data-sheet]').forEach((el) => renderSheet(el, { animate }));
}
