/**
 * My Trip page: the selection grouped by destination in the visitor's order, with Remove and
 * Move earlier / later. Drawn from the device's copy at once, then checked against the catalogue.
 */
import { tripGroups, tripItems, removeFromTrip, moveDestination, refreshItems, storageAvailable, tripOrder, type TripItem } from './trip';
import { catalogueImage, priceLabel, countryAfter } from '../lib/activity';
import { announce, reducedMotion } from './announce';
import { hasDraft } from './draft';

type Problem = { id: string; reason: 'inactive' | 'missing'; name?: string; slug?: string };
let problems: Problem[] = [];
let abort: AbortController | null = null;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const title = (slug: string) => slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/** Curated photographs by slug, written into the page by the server (src/pages/my-trip/index.astro). */
type PlacePhoto = { src: string; pos: string };
let photos: Record<string, PlacePhoto> | null = null;
function photoOf(slug: string, first?: TripItem): { src: string; pos: string; catalogue: boolean } | null {
  photos ??= JSON.parse(document.getElementById('place-photos')?.textContent ?? '{}');
  const p = photos![slug];
  if (p) return { ...p, catalogue: false };
  const src = catalogueImage(first?.img, 480, 360);
  return src ? { src, pos: '50% 50%', catalogue: true } : null;
}
function placeName(g: { slug: string; items: TripItem[] }) { return g.items[0]?.dest ?? title(g.slug); }

function routeHtml(groups: { slug: string; items: TripItem[] }[]) {
  if (groups.length === 0) return '';
  return `<ol class="route" role="list" aria-label="Places in your trip, in order">${groups.map((g, i) => {
    const ph = photoOf(g.slug, g.items[0]);
    return `<li class="route__stop"><a href="#tg-${esc(g.slug)}" class="route__link">
      <span class="route__pic">${ph ? `<img src="${esc(ph.src)}" alt="" style="object-position:${esc(ph.pos)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}</span>
      <span class="route__text"><span class="route__n">${i + 1}</span><span class="route__name">${esc(placeName(g))}</span><span class="route__count">${plural(g.items.length, 'activity', 'activities')}</span></span>
    </a></li>`;
  }).join('')}</ol>`;
}

function itemHtml(i: TripItem) {
  const src = catalogueImage(i.img, 240, 180);
  const p = priceLabel(i.price, i.currency);
  return `<li class="ti" data-id="${esc(i.id)}"><div class="ti__clip">
    <div class="ti__thumb">${src ? `<img src="${esc(src)}" alt="" width="120" height="90" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}</div>
    <div class="ti__body"><a class="ti__name" href="/destinations/${esc(i.slug)}#activities">${esc(i.name)}</a>
      <span class="ti__price">${p.listed ? `${esc(p.text)} <span class="ti__ind">indicative</span>` : esc(p.text)}</span></div>
    <button class="ti__remove" type="button" data-remove="${esc(i.id)}" aria-label="Remove ${esc(i.name)}">Remove</button>
  </div></li>`;
}

function groupHtml(g: { slug: string; items: TripItem[] }, index: number, total: number) {
  const first = g.items[0];
  const name = first?.dest ?? title(g.slug);
  const order = total > 1 ? `<div class="tg__order" role="group" aria-label="Position of ${esc(name)}">
      <button type="button" class="tg__move" data-move="-1" data-slug="${esc(g.slug)}" ${index === 0 ? 'disabled' : ''} aria-label="Move ${esc(name)} earlier"><span aria-hidden="true">↑</span> Earlier</button>
      <button type="button" class="tg__move" data-move="1" data-slug="${esc(g.slug)}" ${index === total - 1 ? 'disabled' : ''} aria-label="Move ${esc(name)} later"><span aria-hidden="true">↓</span> Later</button>
    </div>` : '';
  const ph = photoOf(g.slug, first);
  return `<section class="tg" data-slug="${esc(g.slug)}" data-flip-id="${esc(g.slug)}" aria-labelledby="tg-${esc(g.slug)}">
    <a class="tg__window" href="/destinations/${esc(g.slug)}" tabindex="-1" aria-hidden="true"><span class="tg__pic">${ph ? `<img src="${esc(ph.src)}" alt="" style="object-position:${esc(ph.pos)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}</span>${ph?.catalogue ? '<span class="tg__credit">Catalogue photo</span>' : ''}</a>
    <div class="tg__body">
    <header class="tg__head">
      ${total > 1 ? `<span class="tg__num" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>` : ''}
      <div class="tg__title"><h2 class="tg__place" id="tg-${esc(g.slug)}" tabindex="-1">${esc(name)}</h2>
      <p class="tg__meta">${countryAfter(name, first?.country) ? esc(countryAfter(name, first?.country)) + ' · ' : ''}${plural(g.items.length, 'activity', 'activities')}</p></div>
      ${order}
    </header>
    <ol class="tg__items" role="list">${g.items.map(itemHtml).join('')}</ol>
    <a class="tg__more" href="/destinations/${esc(g.slug)}#activities">More in ${esc(name)} <span aria-hidden="true">→</span></a>
    </div>
  </section>`;
}

function render() {
  const root = document.querySelector<HTMLElement>('[data-mytrip]');
  if (!root) return;
  const bad = new Set(problems.map((p) => p.id));
  const groups = tripGroups().map((g) => ({ ...g, items: g.items.filter((i) => !bad.has(i.id)) })).filter((g) => g.items.length);
  const n = groups.reduce((a, g) => a + g.items.length, 0);
  const all = tripItems().length;
  root.dataset.state = all ? 'filled' : 'empty';
  document.querySelector<HTMLElement>('[data-storage-note]')!.hidden = storageAvailable();
  const count = document.querySelector<HTMLElement>('[data-mytrip-count]')!;
  count.textContent = n ? `${plural(n, 'activity', 'activities')} in ${plural(groups.length, 'place', 'places')}. Kept on this device until you send it.` : 'Kept on this device.';
  root.querySelector<HTMLElement>('[data-empty]')!.hidden = all > 0;
  root.querySelector<HTMLElement>('[data-next]')!.hidden = n === 0;
  const link = root.querySelector<HTMLAnchorElement>('[data-builder-link]');
  if (link) link.firstChild!.textContent = hasDraft() ? 'Continue the details ' : 'Plan the details ';

  const box = root.querySelector<HTMLElement>('[data-problems]')!;
  const live = problems.filter((p) => tripItems().some((i) => i.id === p.id));
  box.hidden = live.length === 0;
  box.querySelector('[data-problem-list]')!.innerHTML = live.map((p) => {
    const cached = tripItems().find((i) => i.id === p.id);
    const name = cached?.name || p.name || 'An activity';
    return `<li class="ti ti--gone" data-id="${esc(p.id)}"><div class="ti__clip"><div class="ti__body"><span class="ti__name">${esc(name)}</span>
      <span class="ti__price">${p.reason === 'inactive' ? 'Withdrawn from the catalogue' : 'Not found in the catalogue'}</span></div>
      <button class="ti__remove" type="button" data-remove="${esc(p.id)}" aria-label="Remove ${esc(name)}">Remove</button></div></li>`;
  }).join('');

  const route = document.querySelector<HTMLElement>('[data-route]');
  if (route) route.innerHTML = groups.length > 1 ? routeHtml(groups) : '';
  const host = root.querySelector<HTMLElement>('[data-groups]')!;
  host.innerHTML = groups.map((g, i) => groupHtml(g, i, groups.length)).join('') +
    (n ? `<div class="mytrip__end"><a class="btn" href="/my-trip/details">${hasDraft() ? 'Continue the details' : 'Plan the details'} <span class="btn__arrow" aria-hidden="true">→</span></a></div>` : '');
}

async function check() {
  const items = tripItems();
  if (!items.length) return;
  abort?.abort();
  abort = new AbortController();
  try {
    const res = await fetch(`/api/activities.json?ids=${items.map((i) => i.id).join(',')}&order=${tripOrder().join(',')}`, { signal: abort.signal });
    if (!res.ok) return;
    const data = await res.json();
    refreshItems(data.items);
    problems = data.unavailable ?? [];
    render();
  } catch { /* offline or aborted: keep what the device knows */ }
}

async function move(slug: string, dir: -1 | 1, btn: HTMLButtonElement) {
  const groups = [...document.querySelectorAll<HTMLElement>('.tg')];
  const animate = !reducedMotion() && groups.length > 1;
  let state: unknown = null;
  let Flip: typeof import('gsap/Flip').Flip | null = null;
  if (animate) {
    const [{ gsap }, f] = await Promise.all([import('gsap'), import('gsap/Flip')]);
    gsap.registerPlugin(f.Flip);
    Flip = f.Flip;
    state = Flip.getState(groups);
  }
  if (!moveDestination(slug, dir)) return;
  render();
  if (Flip && state) Flip.from(state as ReturnType<typeof Flip.getState>, { targets: '.tg', duration: 0.28, ease: 'power2.inOut', absolute: false });
  const order = tripOrder();
  const pos = order.indexOf(slug);
  const name = document.querySelector(`#tg-${CSS.escape(slug)}`)?.textContent ?? slug;
  announce(`${name} moved to position ${pos + 1} of ${order.length}.`);
  const again = document.querySelector<HTMLButtonElement>(`.tg__move[data-slug="${CSS.escape(slug)}"][data-move="${dir}"]`);
  const other = document.querySelector<HTMLButtonElement>(`.tg__move[data-slug="${CSS.escape(slug)}"][data-move="${-dir}"]`);
  (again && !again.disabled ? again : other)?.focus();
  void btn;
}

function remove(id: string, btn: HTMLElement) {
  const li = btn.closest<HTMLElement>('.ti');
  const section = btn.closest<HTMLElement>('.tg');
  const name = li?.querySelector('.ti__name')?.textContent ?? 'Activity';
  // Where focus goes next: the following row's Remove, else the previous one, else the group heading.
  const rows = section ? [...section.querySelectorAll<HTMLElement>('.ti')] : [];
  const at = li ? rows.indexOf(li) : -1;
  const nextId = (rows[at + 1] ?? rows[at - 1])?.dataset.id;
  const slug = section?.dataset.slug;
  const finish = () => {
    removeFromTrip(id);
    problems = problems.filter((p) => p.id !== id);
    render();
    const target = (nextId && document.querySelector<HTMLElement>(`.ti[data-id="${CSS.escape(nextId)}"] .ti__remove`))
      || (slug && document.querySelector<HTMLElement>(`#tg-${CSS.escape(slug)}`))
      || document.querySelector<HTMLElement>('.tg__place')
      || document.querySelector<HTMLElement>('#mytrip-title');
    if (target && !target.hasAttribute('tabindex') && target.tagName === 'H1') target.setAttribute('tabindex', '-1');
    target?.focus();
    const left = tripItems().length;
    announce(`Removed ${name}. ${left ? `${plural(left, 'activity', 'activities')} left.` : 'My Trip is empty.'}`);
  };
  if (li && !reducedMotion()) {
    li.classList.add('is-leaving');
    window.setTimeout(finish, 200);
  } else finish();
}

function onClick(e: Event) {
  if (!document.querySelector('[data-mytrip]')) return;
  const t = e.target as HTMLElement;
  const rm = t.closest<HTMLButtonElement>('[data-remove]');
  if (rm) return remove(rm.dataset.remove!, rm);
  const mv = t.closest<HTMLButtonElement>('[data-move]');
  if (mv && !mv.disabled) return void move(mv.dataset.slug!, Number(mv.dataset.move) as -1 | 1, mv);
}

function setup() {
  if (!document.querySelector('[data-mytrip]')) return;
  problems = [];
  render();
  check();
}

document.addEventListener('astro:page-load', setup);
document.addEventListener('click', onClick);
window.addEventListener('storage', (e) => { if (e.key?.startsWith('site1.trip') && document.querySelector('[data-mytrip]')) render(); });
