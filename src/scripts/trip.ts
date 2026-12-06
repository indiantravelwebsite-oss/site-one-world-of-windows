/**
 * My Trip: the visitor's activity selection, kept on the device until an enquiry is submitted.
 * Nothing is sent to a server from here.
 */
export type TripItem = { id: string; slug: string; name: string; addedAt: number };

const KEY = 'site1.trip.v1';
const EVENT = 'trip:change';

function read(): TripItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.items) ? parsed.items : [];
  } catch {
    return [];
  }
}

function write(items: TripItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ items, updatedAt: Date.now() }));
  } catch {
    /* storage unavailable: the selection lives for this page only */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { items } }));
}

export function tripItems(): TripItem[] {
  return read();
}

export function inTrip(id: string): boolean {
  return read().some((i) => i.id === id);
}

export function addToTrip(item: Omit<TripItem, 'addedAt'>): boolean {
  const items = read();
  if (items.some((i) => i.id === item.id)) return false;
  items.push({ ...item, addedAt: Date.now() });
  write(items);
  return true;
}

export function removeFromTrip(id: string) {
  write(read().filter((i) => i.id !== id));
}

export function clearTrip() {
  write([]);
}

export function onTripChange(fn: (items: TripItem[]) => void) {
  const handler = (e: Event) => fn((e as CustomEvent).detail?.items ?? read());
  window.addEventListener(EVENT, handler);
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) fn(read());
  });
  return () => window.removeEventListener(EVENT, handler);
}

/** Keeps every [data-trip-count] and [data-trip-cta] in step with the selection. */
export function syncTripUI() {
  const items = read();
  document.querySelectorAll<HTMLElement>('[data-trip-count]').forEach((el) => {
    el.textContent = String(items.length);
    el.dataset.empty = items.length === 0 ? 'true' : 'false';
  });
  document.querySelectorAll<HTMLElement>('[data-trip-cta]').forEach((el) => {
    el.hidden = items.length === 0;
  });
  document.querySelectorAll<HTMLElement>('[data-trip-empty-cta]').forEach((el) => {
    el.hidden = items.length > 0;
  });
  document.querySelectorAll<HTMLButtonElement>('[data-add-activity]').forEach((btn) => {
    const id = btn.dataset.addActivity!;
    const selected = items.some((i) => i.id === id);
    btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    const label = btn.querySelector('[data-add-label]');
    if (label) label.textContent = selected ? 'In My Trip' : 'Add to My Trip';
  });
}
