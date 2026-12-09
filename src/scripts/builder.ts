/**
 * The trip builder (/my-trip/details). Questions are typed data in src/lib/trip-questions.ts; this
 * script draws the current one, saves every input to the device draft, validates on Continue, keeps
 * the chapter rail and the trip sheet in step, and sends the enquiry only from the review's Send
 * button. Success is shown only when the server acknowledges a stored enquiry.
 */
import {
  CHAPTERS, ENQUIRY_SCHEMA, ROUTE, DATE_MODES, VISA, FLIGHTS, AIRLINES, CABINS, STAYS,
  path, screen, validateAll, clean, todayISO,
  type Answers, type Context, type ScreenId, type Errors, type ChapterKey, type Choice,
} from '../lib/trip-questions';
import { loadDraft, saveDraft, clearDraft, type Draft } from './draft';
import { tripGroups, tripItems, tripOrder, refreshItems, removeFromTrip, moveDestination, storageAvailable, clearTrip } from './trip';
import { catalogueImage, priceLabel, splitName } from '../lib/activity';
import { announce, reducedMotion } from './announce';

type Problem = { id: string; reason: 'inactive' | 'missing'; name?: string };
type SendState = { kind: 'unavailable' | 'network' | 'invalid' | 'items' | 'error'; message: string } | null;

let draft: Draft;
let problems: Problem[] = [];
let returnTo: ScreenId | null = null;
let shown: Errors = {};
let sending = false;
let sendState: SendState = null;
let busy = false;
let lastLines = new Map<string, string>();

const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const title = (slug: string) => slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const brand = () => $('[data-builder]')?.dataset.brand ?? 'us';

/* ---------- Context and values ---------- */

function groups() {
  const bad = new Set(problems.map((p) => p.id));
  return tripGroups().map((g) => ({ ...g, items: g.items.filter((i) => !bad.has(i.id)) })).filter((g) => g.items.length);
}
function ctx(): Context {
  return { places: groups().map((g) => ({ slug: g.slug, name: g.items[0]?.dest ?? title(g.slug) })), today: todayISO() };
}
function get(p: string): unknown {
  return p.split('.').reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string, unknown>)[k]), draft.answers);
}
function set(p: string, v: unknown) {
  const ks = p.split('.');
  let o = draft.answers as Record<string, unknown>;
  for (const k of ks.slice(0, -1)) o = (o[k] ??= {}) as Record<string, unknown>;
  if (v === undefined || v === '') delete o[ks[ks.length - 1]];
  else o[ks[ks.length - 1]] = v;
}

/* ---------- Field markup ---------- */

const err = (name: string) => `<p class="f__error" id="err-${name.replace(/\W/g, '-')}" data-error-for="${esc(name)}" hidden></p>`;
function text(name: string, label: string, o: { hint?: string; list?: string; autocomplete?: string; type?: string; inputmode?: string; optional?: boolean; cls?: string; placeholder?: string } = {}) {
  const id = `f-${name.replace(/\W/g, '-')}`;
  return `<div class="f ${o.cls ?? ''}" data-field="${esc(name)}">
    <label class="f__label" for="${id}">${esc(label)}${o.optional ? ' <span class="f__opt">optional</span>' : ''}</label>
    ${o.hint ? `<p class="f__hint" id="${id}-hint">${o.hint}</p>` : ''}
    <input class="f__input" id="${id}" name="${esc(name)}" type="${o.type ?? 'text'}" value="${esc(get(name) ?? '')}"
      ${o.list ? `list="${o.list}"` : ''} ${o.autocomplete ? `autocomplete="${o.autocomplete}"` : 'autocomplete="off"'} ${o.inputmode ? `inputmode="${o.inputmode}"` : ''}
      ${o.placeholder ? `placeholder="${esc(o.placeholder)}"` : ''} ${o.hint ? `aria-describedby="${id}-hint"` : ''} ${o.type === 'date' ? `min="${todayISO()}"` : ''}>
    ${err(name)}
  </div>`;
}
function area(name: string, label: string, hint = '') {
  const id = `f-${name.replace(/\W/g, '-')}`;
  return `<div class="f" data-field="${esc(name)}">
    <label class="f__label" for="${id}">${esc(label)} <span class="f__opt">optional</span></label>
    ${hint ? `<p class="f__hint" id="${id}-hint">${hint}</p>` : ''}
    <textarea class="f__input f__area" id="${id}" name="${esc(name)}" rows="3" ${hint ? `aria-describedby="${id}-hint"` : ''}>${esc(get(name) ?? '')}</textarea>
    ${err(name)}
  </div>`;
}
function radios(name: string, legend: string, choices: Choice[], o: { cls?: string; hint?: string; legendCls?: string } = {}) {
  const v = get(name);
  return `<fieldset class="f f--choice ${o.cls ?? ''}" data-field="${esc(name)}">
    <legend class="f__legend ${o.legendCls ?? ''}">${legend}</legend>
    ${o.hint ? `<p class="f__hint">${o.hint}</p>` : ''}
    <div class="opts">${choices.map((c) => `<label class="opt"><input type="radio" name="${esc(name)}" value="${esc(c.value)}" ${v === c.value ? 'checked' : ''}>
      <span class="opt__box" aria-hidden="true"></span><span class="opt__text"><span class="opt__label">${esc(c.label)}</span>${c.hint ? `<span class="opt__hint">${esc(c.hint)}</span>` : ''}</span></label>`).join('')}</div>
    ${err(name)}
  </fieldset>`;
}
function stepper(name: string, label: string, hint: string, min: number, max: number, fallback: number) {
  const id = `f-${name.replace(/\W/g, '-')}`;
  const v = Number(get(name) ?? fallback);
  const noun = label.toLowerCase();
  return `<div class="f f--step" data-field="${esc(name)}">
    <label class="f__label" for="${id}">${esc(label)}</label><p class="f__hint" id="${id}-hint">${esc(hint)}</p>
    <div class="step">
      <button type="button" class="step__btn" data-step="-1" data-for="${esc(name)}" aria-label="Fewer ${noun}" ${v <= min ? 'disabled' : ''}>−</button>
      <input class="step__input" id="${id}" name="${esc(name)}" type="number" inputmode="numeric" min="${min}" max="${max}" step="1" value="${v}" aria-describedby="${id}-hint" data-number>
      <button type="button" class="step__btn" data-step="1" data-for="${esc(name)}" aria-label="More ${noun}" ${v >= max ? 'disabled' : ''}>+</button>
    </div>
    ${err(name)}
  </div>`;
}
const when = (cond: string, html: string) => `<div class="reveal-if" data-show-if="${esc(cond)}">${html}</div>`;

/* ---------- Screens ---------- */

function selectionHtml(c: Context) {
  const gs = groups();
  if (!tripItems().length) {
    return `<div class="q__empty"><p>My Trip is empty. The details start from the activities you choose, so begin there: open a destination and add what you would like to do.</p>
      <a class="btn" href="/destinations">Explore destinations <span class="btn__arrow" aria-hidden="true">→</span></a></div>`;
  }
  const prob = problems.length ? `<div class="q__problems" role="region" aria-labelledby="sel-problems"><h2 id="sel-problems" class="q__sub">No longer in the catalogue</h2>
    <p>These cannot be included in an enquiry. Remove them, or go back to browsing for something similar.</p>
    <ul role="list">${problems.map((p) => {
      const name = tripItems().find((i) => i.id === p.id)?.name || p.name || 'An activity';
      return `<li><span>${esc(name)} <span class="q__why">${p.reason === 'inactive' ? 'withdrawn' : 'not found'}</span></span><button type="button" class="link-btn" data-drop="${esc(p.id)}">Remove from My Trip</button></li>`;
    }).join('')}</ul><a href="/destinations">Browse again</a></div>` : '';
  return `${prob}<p class="q__intro">These are the activities in My Trip. The ${c.places.length > 1 ? 'places come' : 'place comes'} from them, so you will not be asked where you are going.</p>
    <div class="sel">${gs.map((g) => `<section class="sel__group"><h2 class="sel__place">${esc(g.items[0]?.dest ?? title(g.slug))}</h2><ul role="list">${g.items.map((i) => {
      const src = catalogueImage(i.img, 160, 120);
      return `<li class="sel__item"><span class="sel__thumb">${src ? `<img src="${esc(src)}" alt="" width="80" height="60" loading="lazy" referrerpolicy="no-referrer">` : ''}</span><span>${((t) => `${esc(t.main)}${t.rest ? `<span class="act__sub"> ${esc(t.rest)}</span>` : ''}`)(splitName(i.name))}</span></li>`;
    }).join('')}</ul></section>`).join('')}</div>
    <p class="q__aside"><a href="/my-trip">Change the selection in My Trip</a></p>`;
}

function routeHtml(c: Context) {
  return `<p class="q__intro">You have chosen activities in ${plural(c.places.length, 'place', 'places')}. If you have an order in mind, set it here; the planner will not assume one.</p>
    <ol class="route" role="list">${c.places.map((p, i) => `<li class="route__item" data-flip-id="r-${esc(p.slug)}"><span class="route__num" aria-hidden="true">${i + 1}</span><span class="route__name">${esc(p.name)}</span>
      <span class="route__btns"><button type="button" class="route__btn" data-route-move="-1" data-slug="${esc(p.slug)}" aria-label="Move ${esc(p.name)} earlier" ${i === 0 ? 'disabled' : ''}>↑</button>
      <button type="button" class="route__btn" data-route-move="1" data-slug="${esc(p.slug)}" aria-label="Move ${esc(p.name)} later" ${i === c.places.length - 1 ? 'disabled' : ''}>↓</button></span></li>`).join('')}</ol>
    ${radios('route.mode', 'How should the planner read this list?', ROUTE)}
    ${area('route.note', 'Anything about how these places fit together?', 'For example: “Japan first, then a few quiet days in Bali”.')}`;
}

/** Values a screen shows before anything is typed are saved as answers, so what is seen is what is sent. */
function defaults(id: ScreenId) {
  if (id === 'travellers') {
    if (draft.answers.travellers?.adults === undefined) set('travellers.adults', 1);
    if (draft.answers.travellers?.children === undefined) set('travellers.children', 0);
  }
  if (id === 'contact' && !draft.answers.contact?.dial) set('contact.dial', '+91');
}

function screenBody(id: ScreenId, c: Context): string {
  defaults(id);
  switch (id) {
    case 'selection': return selectionHtml(c);
    case 'route': return routeHtml(c);
    case 'origin':
      return `<p class="q__intro">The city you would set off from. Any place is fine; the list only offers suggestions.</p>
        ${text('origin', 'City or airport', { list: 'origin-suggestions', autocomplete: 'address-level2', cls: 'f--wide' })}`;
    case 'dates':
      return `${radios('dates.mode', 'Which is closest?', DATE_MODES, { cls: 'f--row', legendCls: 'visually-hidden' })}
        ${when('dates.mode=exact', `<div class="pair">${text('dates.start', 'First day', { type: 'date', hint: 'Type it, or pick it from the calendar.' })}${text('dates.end', 'Last day', { type: 'date', hint: 'Including the journey home.' })}</div>`)}
        ${when('dates.mode=flexible', text('dates.roughly', 'Roughly when?', { hint: 'A month, a season or a length of stay. For example “late October, about ten days”.', cls: 'f--wide' }))}
        ${when('dates.mode=undecided', `<p class="q__note">That is fine. The planner can suggest when to go; the catalogue's best times for each place are on its page.</p>`)}`;
    case 'travellers':
      return `<div class="pair pair--steps">${stepper('travellers.adults', 'Adults', '12 years or over. At least one.', 1, 20, 1)}${stepper('travellers.children', 'Children', 'Under 12.', 0, 10, 0)}</div>
        ${when('travellers.children>0', text('travellers.ages', 'Their ages, if you know them', { optional: true, hint: 'Prices and rooms can depend on age. For example “4 and 9”.' }))}`;
    case 'passport':
      return `<p class="q__intro">Visa rules depend on the passport, not where someone lives. If you live somewhere else, that can matter for where a visa is applied for.</p>
        ${text('passport.country', 'Country that issued the passport', { list: 'country-suggestions', autocomplete: 'country-name', cls: 'f--wide' })}
        <div class="f f--check" data-field="passport.mixed"><label class="check"><input type="checkbox" name="passport.mixed" ${get('passport.mixed') ? 'checked' : ''}><span class="check__box" aria-hidden="true"></span><span>Travellers hold different passports</span></label></div>
        ${when('passport.mixed=true', area('passport.note', 'Which passports does the group hold?').replace(' <span class="f__opt">optional</span>', ''))}
        ${when('passport.mixed!true&passport.country', radios('passport.livesThere', 'Do you live in that country?', [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No, I live elsewhere' }], { cls: 'f--row' }))}
        ${when('passport.livesThere=no&passport.mixed!true', text('passport.residence', 'Where do you live now?', { list: 'country-suggestions', autocomplete: 'country-name' }))}`;
    case 'visa':
      return `<p class="q__intro">This tells the planner where you stand. It is not visa advice: what is needed depends on each passport and is confirmed with official sources.</p>
        ${c.places.map((p) => radios(`visa.${p.slug}`, c.places.length > 1 ? `Visa for ${esc(p.name)}` : `Visa for ${esc(p.name)}`, VISA, { cls: 'f--grid2' })).join('')}`;
    case 'flights':
      return `${radios('flights.want', 'Flights', FLIGHTS, { cls: 'f--row', legendCls: 'visually-hidden' })}
        ${when('flights.want=yes|not-sure', `${radios('flights.airline', 'Preferred airline', AIRLINES, { cls: 'f--grid2' })}
          ${when('flights.airline=other', text('flights.airlineOther', 'Which airline?'))}
          ${radios('flights.cabin', 'Cabin', CABINS, { cls: 'f--grid2' })}
          <p class="q__note">Preferences guide the planner. Availability and fares are confirmed when they reply.</p>`)}`;
    case 'stay':
      return `${radios('stay.level', 'Standard of stay', STAYS, { cls: 'f--grid2', legendCls: 'visually-hidden' })}
        ${area('stay.note', 'Anything about where you stay?', 'For example: near the old town, a pool, connecting rooms.')}
        <p class="q__note">A guide for the planner, not a booking: hotels are suggested when they reply.</p>`;
    case 'contact':
      return `<p class="q__intro">A planner uses these to reply to this enquiry, and for nothing else.</p>
        ${text('contact.name', 'Your name', { autocomplete: 'name', cls: 'f--wide' })}
        <div class="f f--phone"><span class="f__label" id="phone-label">Phone</span><p class="f__hint" id="phone-hint">Country code, then the number.</p>
          <div class="phone">${text('contact.dial', 'Country code', { autocomplete: 'tel-country-code', inputmode: 'tel', cls: 'phone__dial' })}${text('contact.phone', 'Number', { type: 'tel', autocomplete: 'tel-national', inputmode: 'tel', cls: 'phone__num' })}</div></div>
        ${text('contact.email', 'Email', { type: 'email', autocomplete: 'email', cls: 'f--wide' })}
        ${area('contact.note', 'Anything else we should know?', 'An occasion, a pace, access needs, a budget if you have one in mind.')}`;
    default: return '';
  }
}

/* ---------- Review ---------- */

const SHORT: Partial<Record<ScreenId, string>> = { route: 'Order', origin: 'Travelling from', dates: 'Dates', travellers: 'Travellers', passport: 'Passport', visa: 'Visa', flights: 'Flights', stay: 'Stay', contact: 'Contact' };

function reviewHtml(c: Context) {
  const all = validateAll(draft.answers, c);
  const missing = Object.keys(all).filter((k) => k !== 'selection') as ScreenId[];
  const gs = groups();
  const acts = `<section class="rv" aria-labelledby="rv-acts"><header class="rv__head"><h2 id="rv-acts">Activities</h2><button type="button" class="link-btn" data-edit="selection" aria-label="Edit activities">Edit</button></header>
    ${problems.length ? `<p class="rv__missing">${plural(problems.length, 'activity is', 'activities are')} no longer available. <button type="button" class="link-btn" data-edit="selection">Review the selection</button></p>` : ''}
    ${gs.map((g) => `<div class="rv__place"><h3>${esc(g.items[0]?.dest ?? title(g.slug))}</h3><ul role="list">${g.items.map((i) => {
      const p = priceLabel(i.price, i.currency);
      return `<li><span class="rv__act">${esc(i.name)}</span><span class="rv__price">${p.listed ? `${esc(p.text)} <span class="ti__ind">indicative</span>` : esc(p.text)}</span></li>`;
    }).join('')}</ul></div>`).join('')}
    <p class="rv__fine">Starting prices are the catalogue's, in each place's currency. They are not added together; the planner agrees the final price with you.</p></section>`;
  const chapters = (['selection', 'outline', 'details', 'contact'] as ChapterKey[]).map((ch) => {
    const screens = path(draft.answers, c).filter((s) => s.chapter === ch && s.id !== 'selection' && s.id !== 'review');
    if (!screens.length) return '';
    const name = CHAPTERS.find((x) => x.key === ch)!.name;
    return `<section class="rv" aria-labelledby="rv-${ch}"><header class="rv__head"><h2 id="rv-${ch}">${ch === 'selection' ? 'How the places fit' : name}</h2></header><dl class="rv__list">${screens.map((s) => {
      // The row's label already names the subject: drop the sheet's own lead-in ("Stay: ", "From ").
      const lines = s.summary(draft.answers, c).map((l) => l.replace(/^(Stay|Visa|Passports|Roughly): /, (m) => (m.startsWith('Roughly') ? 'Roughly ' : '')).replace(/^From (?=\S)/, s.id === 'origin' ? '' : 'From ')).map((l) => l.replace(/^\w/, (ch) => ch.toUpperCase()));
      const bad = !!all[s.id];
      const extra = s.id === 'contact' && draft.answers.contact?.note ? [`Note: “${draft.answers.contact.note}”`] : [];
      return `<div class="rv__row${bad ? ' rv__row--bad' : ''}"><dt>${esc(SHORT[s.id] ?? s.id)}</dt><dd>${bad ? `<span class="rv__need">Needs an answer</span>${lines.length ? `<span class="rv__partial">${lines.map(esc).join('<br>')}</span>` : ''}` : [...lines, ...extra].map(esc).join('<br>')}</dd>
        <dd class="rv__edit"><button type="button" class="link-btn" data-edit="${s.id}" aria-label="Edit ${esc(SHORT[s.id] ?? s.id)}">Edit</button></dd></div>`;
    }).join('')}</dl></section>`;
  }).join('');
  const blocked = missing.length || problems.length || !gs.length;
  return `<p class="q__intro">Check everything below and edit anything; your other answers stay as they are. Nothing has been sent yet.</p>
    ${acts}${chapters}
    <div class="send" data-send-area>
      <div class="send__what"><h2 class="send__title">What happens next</h2>
        <p>A person at ${esc(brand())} reads your enquiry and gets in touch by phone or email to talk it through. Together you agree a plan and a price; they may then share an invoice link with you.</p>
        <p>Sending is not a booking or a quote, and nothing is paid on this site. Your answers and contact details go to ${esc(brand())} for this enquiry only.</p></div>
      <div class="send__act">
        ${blocked ? `<p class="send__blocked" id="send-blocked">${!gs.length ? 'Add at least one activity before sending.' : problems.length ? 'Remove the activities that are no longer available before sending.' : `${plural(missing.length, 'answer is', 'answers are')} needed before sending: ${missing.map((m) => `<button type="button" class="link-btn" data-edit="${m}">${esc(SHORT[m] ?? m)}</button>`).join(', ')}.`}</p>` : ''}
        <button type="submit" class="btn send__btn" data-send ${blocked ? 'aria-disabled="true" aria-describedby="send-blocked"' : ''}>Send trip enquiry</button>
        <div class="send__status" data-send-status role="status" tabindex="-1">${sendStateHtml()}</div>
      </div>
    </div>`;
}

function sendStateHtml() {
  if (!sendState) return '';
  const head = { unavailable: 'Not sent: enquiries are not open yet', network: 'Not confirmed as sent', invalid: 'Not sent: some answers need attention', items: 'Not sent: the selection has changed', error: 'Not sent' }[sendState.kind];
  const reach = sendState.kind === 'unavailable' || sendState.kind === 'network' || sendState.kind === 'error' ? reachHtml() : '';
  return `<div class="notice notice--${sendState.kind}"><p class="notice__title">${head}</p><p>${esc(sendState.message)}</p>${reach}</div>`;
}

/** The company's phone numbers and email, for when the enquiry could not be sent from here. */
function reachHtml() {
  let c: { phones?: { label: string; tel: string }[]; email?: string | null } = {};
  try { c = JSON.parse($('[data-builder]')?.dataset.contact ?? '{}'); } catch {}
  const phones = (c.phones ?? []).map((p) => `<a href="tel:${esc(p.tel)}">${esc(p.label)}</a>`);
  if (!phones.length && !c.email) return '';
  const parts = [phones.length ? `call ${phones.join(' or ')}` : '', c.email ? `email <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''].filter(Boolean);
  return `<p class="notice__reach">To talk to a person at ${esc(brand())} now, ${parts.join(', or ')}.</p>`;
}

/* ---------- Drawing ---------- */

function chapterOf(id: ScreenId) { return screen(id).chapter; }

function draw(id: ScreenId) {
  const c = ctx();
  const s = screen(id);
  const stage = $('[data-stage]')!;
  const chapter = CHAPTERS.find((x) => x.key === s.chapter)!;
  const ps = path(draft.answers, c);
  const isFirst = ps[0]?.id === id;
  const fromReview = returnTo === 'review' && id !== 'review';
  const canContinue = id !== 'review' && !(id === 'selection' && (!tripItems().length));
  const body = id === 'review' ? reviewHtml(c) : screenBody(id, c);
  stage.innerHTML = `<form class="q q--${id}" data-screen="${id}" novalidate aria-labelledby="q-title">
    <p class="q__chapter" data-q-chapter>${esc(chapter.name)}</p>
    <h1 class="q__title" id="q-title" tabindex="-1">${esc(s.title(c))}</h1>
    <div class="q__summary" data-error-summary role="alert" hidden></div>
    <div class="q__body">${body}</div>
    ${id === 'review' ? '' : `<div class="q__actions">
      ${isFirst ? `<a class="btn btn--ghost q__back" href="/my-trip">Back to My Trip</a>` : `<button type="button" class="btn btn--ghost q__back" data-back>${fromReview ? 'Back to review' : 'Back'}</button>`}
      ${canContinue ? `<button type="submit" class="btn q__next">${fromReview ? 'Save and return to review' : 'Continue'} <span class="btn__arrow" aria-hidden="true">→</span></button>` : ''}
    </div>`}
    ${id === 'review' ? `<div class="q__actions q__actions--review"><button type="button" class="btn btn--ghost q__back" data-back>Back</button></div>` : ''}
  </form>`;
  applyConditions(stage);
  rail();
}

function applyConditions(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-show-if]').forEach((el) => {
    const ok = el.dataset.showIf!.split('&').every((cond) => {
      let m = cond.match(/^([\w.-]+)(!=|=|>)(.*)$/) ?? cond.match(/^([\w.-]+)(!)(.*)$/);
      if (!m) { m = [cond, cond, 'exists', '']; }
      const v = get(m[1]);
      if (m[2] === 'exists') return v !== undefined && v !== '' && v !== false;
      if (m[2] === '>') return Number(v ?? 0) > Number(m[3]);
      const opts = m[3].split('|');
      const hit = opts.includes(String(v));
      return m[2] === '=' ? hit : !hit;
    });
    if (el.hidden === ok) el.hidden = !ok;
  });
}

function rail() {
  const c = ctx();
  const all = validateAll(draft.answers, c);
  const ps = path(draft.answers, c);
  const current = chapterOf(draft.at);
  let reachable = true;
  for (const ch of CHAPTERS) {
    const item = $(`.rail__item[data-chapter="${ch.key}"]`);
    if (!item) continue;
    const screens = ps.filter((s) => s.chapter === ch.key);
    const done = ch.key !== 'review' && screens.length > 0 && screens.every((s) => draft.visited.includes(s.id) && !all[s.id]);
    const state = ch.key === current ? 'current' : done ? 'done' : 'upcoming';
    item.dataset.state = state;
    const btn = item.querySelector<HTMLButtonElement>('button')!;
    btn.disabled = !(state !== 'upcoming' || reachable);
    if (state === 'current') btn.setAttribute('aria-current', 'step'); else btn.removeAttribute('aria-current');
    item.querySelector('[data-rail-state]')!.textContent = state === 'done' ? ', done' : state === 'current' ? ', current' : ', not started';
    const sum = ch.key === 'review' ? '' : done ? screens.flatMap((s) => s.summary(draft.answers, c)).slice(0, 1).join('') : '';
    item.querySelector('[data-rail-sum]')!.textContent = sum;
    if (!done && state !== 'current') reachable = false;
    if (state === 'current' && screens.some((s) => all[s.id])) reachable = false;
  }
}

/** The answers in the trip sheet: one line per answered screen, changed lines flash in place. */
function answersSheet(animate: boolean) {
  const c = ctx();
  const all = validateAll(draft.answers, c);
  const ps = path(draft.answers, c).filter((s) => s.id !== 'selection' && s.id !== 'review');
  const chapters = (['selection', 'outline', 'details', 'contact'] as ChapterKey[]).map((ch) => ({
    ch, lines: ps.filter((s) => s.chapter === ch && draft.visited.includes(s.id) && !all[s.id]).flatMap((s) => s.summary(draft.answers, c).map((l, i) => ({ key: `${s.id}:${i}`, text: l }))),
  })).filter((x) => x.lines.length);
  const n = tripItems().length;
  document.querySelectorAll<HTMLElement>('[data-peek-label]').forEach((el) => { el.textContent = `Your trip · ${plural(n, 'activity', 'activities')}`; });
  const next = new Map<string, string>();
  document.querySelectorAll<HTMLElement>('[data-sheet-answers]').forEach((host) => {
    host.innerHTML = chapters.map((x) => `<section class="ans"><h3 class="ans__head">${esc(x.ch === 'selection' ? 'Order' : CHAPTERS.find((c2) => c2.key === x.ch)!.name)}</h3><ul role="list">${x.lines.map((l) => `<li class="ans__line" data-key="${l.key}">${esc(l.text)}</li>`).join('')}</ul></section>`).join('');
    if (!animate || reducedMotion()) return;
    host.querySelectorAll<HTMLElement>('.ans__line').forEach((li) => {
      const before = lastLines.get(li.dataset.key!);
      if (before === undefined) li.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      else if (before !== li.textContent) li.animate([{ backgroundColor: 'var(--paper-2)' }, { backgroundColor: 'transparent' }], { duration: 600, easing: 'ease-out' });
    });
  });
  for (const x of chapters) for (const l of x.lines) next.set(l.key, l.text);
  lastLines = next;
}

/* ---------- Moving between screens ---------- */

async function go(id: ScreenId, o: { focus?: boolean } = {}) {
  const stage = $('[data-stage]');
  if (!stage) return;
  const fromChapter = chapterOf(draft.at);
  const changedChapter = fromChapter !== chapterOf(id);
  busy = true;
  stage.getAnimations().forEach((a) => a.cancel());
  const animate = !reducedMotion() && !!stage.querySelector('form');
  if (animate) {
    const out = stage.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-4px)' }], { duration: 120, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
    await out.finished.catch(() => {});
  }
  draft.at = id;
  shown = {};
  saveDraft(draft);
  history.replaceState(history.state, '', `#${id}`);
  draw(id);
  stage.getAnimations().forEach((a) => a.cancel());
  if (animate) {
    stage.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    if (changedChapter) $('[data-q-chapter]', stage)?.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  }
  // Each question starts with the chapter rail in view: never left scrolled part-way down a previous answer.
  const header = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 64;
  const railTop = ($('.rail')?.getBoundingClientRect().top ?? 0) + scrollY - header - 12;
  if (scrollY > Math.max(0, railTop) + 2) window.scrollTo({ top: Math.max(0, railTop), behavior: 'auto' });
  if (o.focus !== false) $('#q-title')?.focus({ preventScroll: true });
  busy = false;
}

function nextOf(id: ScreenId): ScreenId {
  const ps = path(draft.answers, ctx());
  const i = ps.findIndex((s) => s.id === id);
  return ps[Math.min(i + 1, ps.length - 1)]?.id ?? 'review';
}
function prevOf(id: ScreenId): ScreenId | null {
  const ps = path(draft.answers, ctx());
  const i = ps.findIndex((s) => s.id === id);
  return i > 0 ? ps[i - 1].id : null;
}

/** Shows errors for the current screen. Returns true when the screen can be left. */
function check(id: ScreenId): boolean {
  const c = ctx();
  const errors = screen(id).validate(draft.answers, c);
  if (id === 'selection' && problems.length) errors.selection = 'Remove the activities that are no longer available first.';
  shown = errors;
  const form = $<HTMLFormElement>('form[data-screen]');
  if (!form) return true;
  form.querySelectorAll<HTMLElement>('[data-error-for]').forEach((p) => { p.hidden = true; p.textContent = ''; });
  form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
  const keys = Object.keys(errors);
  const summary = $('[data-error-summary]', form)!;
  if (!keys.length) { summary.hidden = true; summary.innerHTML = ''; return true; }
  for (const k of keys) {
    const p = form.querySelector<HTMLElement>(`[data-error-for="${CSS.escape(k)}"]`);
    if (p) { p.textContent = errors[k]; p.hidden = false; }
    form.querySelectorAll<HTMLInputElement>(`[name="${CSS.escape(k)}"]`).forEach((input) => {
      input.setAttribute('aria-invalid', 'true');
      const ids = new Set((input.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean));
      if (p) ids.add(p.id);
      input.setAttribute('aria-describedby', [...ids].join(' '));
    });
  }
  if (keys.length > 1) {
    summary.innerHTML = `<p>${plural(keys.length, 'answer needs', 'answers need')} attention:</p><ul>${keys.map((k) => `<li><a href="#" data-jump="${esc(k)}">${esc(errors[k])}</a></li>`).join('')}</ul>`;
    summary.hidden = false;
    summary.setAttribute('tabindex', '-1');
    summary.focus();
  } else {
    summary.hidden = true;
    const first = form.querySelector<HTMLElement>(`[name="${CSS.escape(keys[0])}"]`);
    if (first) first.focus(); else { summary.innerHTML = `<p>${esc(errors[keys[0]])}</p>`; summary.hidden = false; }
  }
  return false;
}

function cont() {
  if (busy) return;
  const id = draft.at;
  if (id === 'review') return;
  if (!check(id)) return;
  if (!draft.visited.includes(id)) draft.visited.push(id);
  saveDraft(draft);
  answersSheet(true);
  const target = returnTo === 'review' ? 'review' : nextOf(id);
  if (target === 'review') returnTo = null;
  const label = screen(id).summary(draft.answers, ctx())[0];
  if (label) announce(`Saved: ${label}.`);
  go(target);
}

function back() {
  if (busy) return;
  if (returnTo === 'review') { returnTo = null; return void go('review'); }
  const p = prevOf(draft.at);
  if (p) go(p);
  else location.assign('/my-trip');
}

/* ---------- Sending ---------- */

async function send() {
  if (sending) return;
  const c = ctx();
  const all = validateAll(draft.answers, c);
  if (problems.length || Object.keys(all).length) {
    sendState = null;
    draw('review');
    $('#send-blocked')?.setAttribute('tabindex', '-1');
    $('#send-blocked')?.focus();
    return;
  }
  sending = true;
  const btn = $<HTMLButtonElement>('[data-send]')!;
  btn.disabled = true;
  btn.textContent = 'Sending…';
  const status = $('[data-send-status]')!;
  status.innerHTML = '';
  sendState = null;
  let ok: { reference: string } | null = null;
  try {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 20_000);
    const res = await fetch('/api/enquiry', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ schema: ENQUIRY_SCHEMA, draftId: draft.id, items: groups().flatMap((g) => g.items.map((i) => i.id)), order: tripOrder(), answers: clean(draft.answers, c) }),
    });
    window.clearTimeout(timer);
    const data = await res.json().catch(() => ({}));
    if (res.status === 201 && data.ok && typeof data.reference === 'string') ok = { reference: data.reference };
    else if (res.status === 503 && data.code === 'intake_unavailable') sendState = { kind: 'unavailable', message: 'Nothing was sent. Your selection and answers are saved on this device, so you can come back and send them once enquiries open.' };
    else if (res.status === 409 && data.code === 'items_unavailable') { problems = data.unavailable ?? []; sendState = { kind: 'items', message: 'Some activities are no longer in the catalogue. Review the selection, then send again.' }; }
    else if (res.status === 422 && data.code === 'invalid') sendState = { kind: 'invalid', message: 'The site could not accept some answers. They are marked above; edit them and send again.' };
    else sendState = { kind: 'error', message: data.message ?? 'The site could not take the enquiry just now. Your answers are kept; try again in a little while.' };
  } catch {
    sendState = { kind: 'network', message: 'The connection failed before the site replied, so the enquiry is not confirmed as sent. Your answers are kept; check your connection and try again.' };
  }
  sending = false;
  if (ok) return done(ok.reference);
  draw('review');
  const s = $('[data-send-status]');
  s?.focus();
}

function done(reference: string) {
  const c = draft.answers.contact;
  try { sessionStorage.setItem('site1.sent', JSON.stringify({ reference, email: c?.email, at: Date.now() })); } catch { /* ignore */ }
  clearDraft();
  clearTrip();
  const stage = $('[data-stage]')!;
  stage.innerHTML = `<div class="q q--done"><p class="q__chapter">Sent</p><h1 class="q__title" id="q-title" tabindex="-1">Your enquiry has been received.</h1>
    <p class="q__intro">Reference <strong>${esc(reference)}</strong>. A person at ${esc(brand())} will get in touch${c?.email ? ` at ${esc(c.email)}` : ''}${c?.phone ? ` or by phone` : ''} to talk it through.</p>
    <p class="q__note">Nothing has been booked or paid for. The plan and the price are agreed with your planner.</p>
    <div class="q__actions"><a class="btn" href="/">Back to the homepage</a><a class="btn btn--ghost" href="/destinations">Keep exploring</a></div></div>`;
  document.querySelectorAll('.rail__item').forEach((el) => ((el as HTMLElement).dataset.state = 'done'));
  $('#q-title')?.focus();
}

/* ---------- Events ---------- */

function onInput(e: Event) {
  const el = e.target as HTMLInputElement;
  if (!el.closest('[data-builder]') || !el.name) return;
  let v: unknown = el.value;
  if (el.type === 'checkbox') v = el.checked || undefined;
  else if (el.dataset.number !== undefined) v = el.value === '' ? undefined : Math.round(Number(el.value));
  else if (el.type === 'radio') { if (!el.checked) return; }
  else if (el.tagName !== 'TEXTAREA' && el.type !== 'date') v = el.value.replace(/^\s+/, '');
  set(el.name, v);
  if (el.name === 'contact.dial' && typeof v === 'string' && v && !v.startsWith('+')) { set(el.name, `+${v}`); }
  saveDraft(draft);
  applyConditions($('[data-stage]')!);
  if (el.dataset.number !== undefined) syncStepper(el.name);
  // An answer that was flagged clears its own error as soon as it is valid.
  if (shown[el.name]) {
    const now = screen(draft.at).validate(draft.answers, ctx());
    if (!now[el.name]) {
      const p = document.querySelector<HTMLElement>(`[data-error-for="${CSS.escape(el.name)}"]`);
      if (p) { p.hidden = true; p.textContent = ''; }
      document.querySelectorAll(`[name="${CSS.escape(el.name)}"]`).forEach((x) => x.removeAttribute('aria-invalid'));
      delete shown[el.name];
    }
  }
}

function syncStepper(name: string) {
  const input = document.querySelector<HTMLInputElement>(`input[name="${CSS.escape(name)}"]`);
  if (!input) return;
  const v = Number(input.value || 0);
  document.querySelectorAll<HTMLButtonElement>(`[data-for="${CSS.escape(name)}"]`).forEach((b) => {
    b.disabled = Number(b.dataset.step) < 0 ? v <= Number(input.min) : v >= Number(input.max);
  });
}

async function onClick(e: Event) {
  const t = e.target as HTMLElement;
  if (!t.closest('[data-builder]')) return;
  const step = t.closest<HTMLButtonElement>('[data-step]');
  if (step) {
    const input = document.querySelector<HTMLInputElement>(`input[name="${CSS.escape(step.dataset.for!)}"]`)!;
    const next = Math.min(Number(input.max), Math.max(Number(input.min), Number(input.value || 0) + Number(step.dataset.step)));
    input.value = String(next);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    if (step.disabled) input.focus();
    return;
  }
  const back_ = t.closest('[data-back]');
  if (back_) return back();
  const edit = t.closest<HTMLElement>('[data-edit]');
  if (edit) { returnTo = 'review'; return void go(edit.dataset.edit as ScreenId); }
  const chapter = t.closest<HTMLElement>('[data-goto-chapter]');
  if (chapter) {
    const c = ctx();
    const ps = path(draft.answers, c).filter((s) => s.chapter === chapter.dataset.gotoChapter);
    const all = validateAll(draft.answers, c);
    const target = ps.find((s) => all[s.id] || !draft.visited.includes(s.id)) ?? ps[0];
    returnTo = null;
    if (target) go(target.id);
    return;
  }
  const jump = t.closest<HTMLElement>('[data-jump]');
  if (jump) { e.preventDefault(); document.querySelector<HTMLElement>(`[name="${CSS.escape(jump.dataset.jump!)}"]`)?.focus(); return; }
  const drop = t.closest<HTMLElement>('[data-drop]');
  if (drop) {
    removeFromTrip(drop.dataset.drop!);
    problems = problems.filter((p) => p.id !== drop.dataset.drop);
    announce('Removed from My Trip.');
    draw(draft.at);
    $('#q-title')?.focus();
    return;
  }
  const mv = t.closest<HTMLButtonElement>('[data-route-move]');
  if (mv && !mv.disabled) {
    const slug = mv.dataset.slug!;
    const dir = Number(mv.dataset.routeMove) as -1 | 1;
    const items = [...document.querySelectorAll<HTMLElement>('.route__item')];
    let state: unknown = null;
    let Flip: typeof import('gsap/Flip').Flip | null = null;
    if (!reducedMotion()) {
      const [{ gsap }, f] = await Promise.all([import('gsap'), import('gsap/Flip')]);
      gsap.registerPlugin(f.Flip);
      Flip = f.Flip;
      state = Flip.getState(items);
    }
    moveDestination(slug, dir);
    const list = $('.route')!;
    const c = ctx();
    const tmp = document.createElement('div');
    tmp.innerHTML = routeHtml(c);
    list.replaceWith(tmp.querySelector('.route')!);
    if (Flip && state) Flip.from(state as ReturnType<typeof Flip.getState>, { targets: '.route__item', duration: 0.26, ease: 'power2.inOut' });
    const pos = c.places.findIndex((p) => p.slug === slug);
    announce(`${c.places[pos]?.name} moved to position ${pos + 1} of ${c.places.length}.`);
    const same = document.querySelector<HTMLButtonElement>(`[data-route-move="${dir}"][data-slug="${CSS.escape(slug)}"]`);
    const other = document.querySelector<HTMLButtonElement>(`[data-route-move="${-dir}"][data-slug="${CSS.escape(slug)}"]`);
    (same && !same.disabled ? same : other)?.focus();
    answersSheet(true);
  }
}

function onSubmit(e: Event) {
  const form = (e.target as HTMLElement).closest<HTMLFormElement>('form[data-screen]');
  if (!form) return;
  e.preventDefault();
  e.stopPropagation();
  if (form.dataset.screen === 'review') {
    const btn = $<HTMLButtonElement>('[data-send]');
    if (btn?.getAttribute('aria-disabled') === 'true') {
      $('#send-blocked')?.setAttribute('tabindex', '-1');
      $('#send-blocked')?.focus();
      return;
    }
    void send();
  } else cont();
}

/* ---------- Setup ---------- */

async function resolveSelection() {
  const items = tripItems();
  if (!items.length) return;
  try {
    const res = await fetch(`/api/activities.json?ids=${items.map((i) => i.id).join(',')}&order=${tripOrder().join(',')}`);
    if (!res.ok) return;
    const data = await res.json();
    refreshItems(data.items);
    problems = data.unavailable ?? [];
  } catch { /* offline: the server checks again when the enquiry is sent */ }
}

function startAt(): ScreenId {
  const c = ctx();
  const ps = path(draft.answers, c);
  const all = validateAll(draft.answers, c);
  const wanted = (location.hash.slice(1) || draft.at) as ScreenId;
  // The furthest screen that can be shown: every screen before it is answered and valid.
  for (const s of ps) {
    if (s.id === wanted) return s.id;
    if (all[s.id] || (!draft.visited.includes(s.id) && s.id !== 'selection')) return s.id;
    if (s.id === 'selection' && problems.length) return 'selection';
  }
  return ps[0].id;
}

async function setup() {
  const root = $('[data-builder]');
  if (!root) return;
  draft = loadDraft();
  problems = [];
  returnTo = null;
  sendState = null;
  sending = false;
  lastLines = new Map();
  $('[data-storage-note]')!.hidden = storageAvailable();
  try {
    const sent = JSON.parse(sessionStorage.getItem('site1.sent') ?? 'null');
    if (sent && !tripItems().length) { sessionStorage.removeItem('site1.sent'); return done(sent.reference); }
  } catch { /* ignore */ }
  draft.at = startAt();
  draw(draft.at);
  answersSheet(false);
  await resolveSelection();
  if (!$('[data-builder]')) return;
  const at = startAt();
  history.replaceState(history.state, '', `#${at}`);
  if (at !== draft.at || problems.length || draft.at === 'selection' || draft.at === 'review') {
    draft.at = at;
    draw(at);
  }
  rail();
  answersSheet(false);
}

document.addEventListener('astro:page-load', setup);
document.addEventListener('input', onInput);
document.addEventListener('change', onInput);
document.addEventListener('click', (e) => void onClick(e));
// Capture phase: the router also listens for submits on the document and would navigate first.
window.addEventListener('submit', onSubmit, true);
window.addEventListener('trip:change', () => { if ($('[data-builder]') && draft) { rail(); answersSheet(true); } });
