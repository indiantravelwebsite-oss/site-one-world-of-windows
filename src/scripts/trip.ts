/**
 * My Trip: the visitor's activity selection, kept on the device until an enquiry is sent.
 * Nothing is sent to a server from here. Display fields (names, photo, price) are a cache for an
 * immediate first paint; the server resolves activity IDs itself when an enquiry is sent.
 * When localStorage is unavailable the selection lives in memory for this page view, and
 * storageAvailable() lets pages say so.
 */
export type TripItem = {
  id: string;
  slug: string;
  name: string;
  addedAt: number;
  dest?: string;
  country?: string;
  img?: string;
  price?: string;
  currency?: string;
};
type Stored = { items: TripItem[]; order?: string[]; updatedAt?: number };

import { catalogueImage } from '../lib/activity';

const KEY = 'site1.trip.v1';
const EVENT = 'trip:change';
let memory: Stored = { items: [] };
let ok: boolean | null = null;

export function storageAvailable(): boolean {
  if (ok !== null) return ok;
  try {
    const k = '__site1_probe';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    ok = true;
  } catch {
    ok = false;
  }
  return ok;
}

function load(): Stored {
  if (!storageAvailable()) return memory;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!parsed || !Array.isArray(parsed.items)) return { items: [] };
    const items = (parsed.items as TripItem[]).filter((i) => i && typeof i.id === 'string' && typeof i.slug === 'string');
    return { items, order: Array.isArray(parsed.order) ? parsed.order.filter((s: unknown) => typeof s === 'string') : undefined };
  } catch {
    return { items: [] };
  }
}

function save(s: Stored) {
  const next = { items: s.items, order: destinationOrder(s), updatedAt: Date.now() };
  memory = next;
  if (storageAvailable()) {
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* full or blocked: memory holds it */ }
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { items: next.items } }));
}

/** Destination slugs in the visitor's order: stored order first, then any others by first addition. */
function destinationOrder(s: Stored): string[] {
  const present = new Set(s.items.map((i) => i.slug));
  const ordered = (s.order ?? []).filter((slug) => present.has(slug));
  for (const i of [...s.items].sort((a, b) => a.addedAt - b.addedAt)) if (!ordered.includes(i.slug)) ordered.push(i.slug);
  return ordered;
}

export function tripItems(): TripItem[] {
  return load().items;
}
export function tripOrder(): string[] {
  return destinationOrder(load());
}

/** Items grouped by destination, in the visitor's order; items within a group in the order added. */
export function tripGroups(): { slug: string; items: TripItem[] }[] {
  const s = load();
  return destinationOrder(s).map((slug) => ({ slug, items: s.items.filter((i) => i.slug === slug).sort((a, b) => a.addedAt - b.addedAt) }));
}

export function inTrip(id: string): boolean {
  return load().items.some((i) => i.id === id);
}

export function addToTrip(item: Omit<TripItem, 'addedAt'>): boolean {
  const s = load();
  if (s.items.some((i) => i.id === item.id)) return false;
  s.items.push({ ...item, addedAt: Date.now() });
  save(s);
  return true;
}

export function removeFromTrip(id: string) {
  const s = load();
  save({ ...s, items: s.items.filter((i) => i.id !== id) });
}

export function clearTrip() {
  save({ items: [] });
}

/** Refreshes the cached display fields of items from resolved catalogue rows. */
export function refreshItems(rows: Pick<TripItem, 'id' | 'name' | 'dest' | 'country' | 'img' | 'price' | 'currency'>[]) {
  const s = load();
  const byId = new Map(rows.map((r) => [r.id, r]));
  let changed = false;
  s.items = s.items.map((i) => {
    const r = byId.get(i.id);
    if (!r) return i;
    const next = { ...i, ...r };
    if (JSON.stringify(next) !== JSON.stringify(i)) changed = true;
    return next;
  });
  if (changed && storageAvailable()) {
    try { localStorage.setItem(KEY, JSON.stringify({ items: s.items, order: destinationOrder(s), updatedAt: Date.now() })); } catch { /* ignore */ }
  }
}

/** Moves a destination one place earlier (-1) or later (+1) in the visitor's order. */
export function moveDestination(slug: string, dir: -1 | 1): boolean {
  const s = load();
  const order = destinationOrder(s);
  const i = order.indexOf(slug);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= order.length) return false;
  [order[i], order[j]] = [order[j], order[i]];
  save({ ...s, order });
  return true;
}

export function onTripChange(fn: (items: TripItem[]) => void) {
  const handler = (e: Event) => fn((e as CustomEvent).detail?.items ?? tripItems());
  const storage = (e: StorageEvent) => { if (e.key === KEY) fn(tripItems()); };
  window.addEventListener(EVENT, handler);
  window.addEventListener('storage', storage);
  return () => { window.removeEventListener(EVENT, handler); window.removeEventListener('storage', storage); };
}

/** Keeps every [data-trip-count], [data-trip-cta], [data-trip-empty-cta] and Add button in step. */
export function syncTripUI() {
  const items = tripItems();
  const n = items.length;
  document.querySelectorAll<HTMLElement>('[data-trip-count]').forEach((el) => {
    if (el.textContent !== String(n)) el.textContent = String(n);
    el.dataset.empty = n === 0 ? 'true' : 'false';
  });
  document.querySelectorAll<HTMLElement>('[data-trip-count-label]').forEach((el) => {
    el.textContent = n === 0 ? 'My Trip, empty' : `My Trip, ${n} ${n === 1 ? 'activity' : 'activities'}`;
  });
  document.querySelectorAll<HTMLElement>('[data-trip-cta]').forEach((el) => { el.hidden = n === 0; });
  document.querySelectorAll<HTMLElement>('[data-trip-empty-cta]').forEach((el) => { el.hidden = n > 0; });
  // The header's trip window: the three most recent choices, as small panes.
  const recent = [...items].sort((a, b) => b.addedAt - a.addedAt).filter((i) => i.img).slice(0, 3);
  const key = recent.map((i) => i.id).join(',');
  document.querySelectorAll<HTMLElement>('[data-trip-panes]').forEach((el) => {
    if (el.dataset.key === key) return;
    el.dataset.key = key;
    el.replaceChildren(...recent.map((i) => {
      const img = new Image(48, 36);
      img.alt = '';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.src = catalogueImage(i.img, 96, 72);
      return img;
    }));
  });
  const ids = new Set(items.map((i) => i.id));
  document.querySelectorAll<HTMLButtonElement>('[data-add-activity]').forEach((btn) => {
    const selected = ids.has(btn.dataset.addActivity!);
    if (btn.getAttribute('aria-pressed') !== String(selected)) btn.setAttribute('aria-pressed', String(selected));
    const label = btn.querySelector('[data-add-label]');
    const text = selected ? 'In My Trip' : 'Add to My Trip';
    if (label && label.textContent !== text) label.textContent = text;
  });
}
