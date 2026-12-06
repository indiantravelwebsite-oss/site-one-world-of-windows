/**
 * The trip questions as typed data. Used by the builder in the browser and by /api/enquiry on the
 * server, so both apply the same rules. Bump DRAFT_VERSION when the shape of Answers changes in a
 * way an older saved draft cannot satisfy; drafts with another version are set aside, not migrated
 * silently.
 */

export const DRAFT_VERSION = 1;
export const ENQUIRY_SCHEMA = 'site1.enquiry/1';

export type Choice<V extends string = string> = { value: V; label: string; hint?: string };

export type RouteMode = 'ordered' | 'undecided' | 'separate';
export type DateMode = 'exact' | 'flexible' | 'undecided';
export type Visa = 'have' | 'need' | 'not-needed' | 'not-sure';
export type Flights = 'yes' | 'no' | 'not-sure';
export type Stay = '3' | '4' | '5' | 'none';

export interface Answers {
  route?: { mode?: RouteMode; note?: string };
  origin?: string;
  dates?: { mode?: DateMode; start?: string; end?: string; roughly?: string };
  travellers?: { adults?: number; children?: number; ages?: string };
  passport?: { country?: string; mixed?: boolean; note?: string; livesThere?: 'yes' | 'no'; residence?: string };
  visa?: Record<string, Visa | undefined>;
  flights?: { want?: Flights; airline?: string; airlineOther?: string; cabin?: string };
  stay?: { level?: Stay; note?: string };
  contact?: { name?: string; dial?: string; phone?: string; email?: string; note?: string };
}

export type Place = { slug: string; name: string };
export type Context = { places: Place[]; today: string };

export const ROUTE: Choice<RouteMode>[] = [
  { value: 'ordered', label: 'One trip, in this order' },
  { value: 'undecided', label: 'One trip, order not decided', hint: 'The planner can suggest one.' },
  { value: 'separate', label: 'Separate trips' },
];
export const DATE_MODES: Choice<DateMode>[] = [
  { value: 'exact', label: 'I have dates' },
  { value: 'flexible', label: 'Roughly, not exact' },
  { value: 'undecided', label: 'Not decided yet' },
];
export const VISA: Choice<Visa>[] = [
  { value: 'have', label: 'I already have one' },
  { value: 'need', label: "I'll need one" },
  { value: 'not-needed', label: 'Not needed for my passport' },
  { value: 'not-sure', label: 'Not sure' },
];
export const FLIGHTS: Choice<Flights>[] = [
  { value: 'yes', label: 'Yes, include flights' },
  { value: 'no', label: "No, I'll arrange them" },
  { value: 'not-sure', label: 'Not sure yet' },
];
export const AIRLINES: Choice[] = [
  { value: 'none', label: 'No preference' },
  { value: 'IndiGo', label: 'IndiGo' },
  { value: 'Air India', label: 'Air India' },
  { value: 'Emirates', label: 'Emirates' },
  { value: 'Qatar Airways', label: 'Qatar Airways' },
  { value: 'Etihad Airways', label: 'Etihad Airways' },
  { value: 'Singapore Airlines', label: 'Singapore Airlines' },
  { value: 'other', label: 'Another airline' },
];
export const CABINS: Choice[] = [
  { value: 'none', label: 'No preference' },
  { value: 'economy', label: 'Economy' },
  { value: 'premium-economy', label: 'Premium Economy' },
  { value: 'business', label: 'Business' },
  { value: 'first', label: 'First' },
];
export const STAYS: Choice<Stay>[] = [
  { value: '3', label: 'Comfortable', hint: 'Around 3-star' },
  { value: '4', label: 'Upper mid-range', hint: 'Around 4-star' },
  { value: '5', label: 'Luxury', hint: '5-star' },
  { value: 'none', label: 'No preference' },
];
export const ORIGIN_SUGGESTIONS = [
  'Mumbai', 'Delhi', 'Bengaluru', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune', 'Ahmedabad', 'Kochi', 'Jaipur',
  'Lucknow', 'Chandigarh', 'Goa', 'Thiruvananthapuram', 'Coimbatore', 'Indore', 'Nagpur', 'Amritsar',
  'Dubai', 'Abu Dhabi', 'Doha', 'Singapore', 'London', 'New York', 'Toronto', 'Sydney',
];
export const PASSPORT_SUGGESTIONS = [
  'India', 'United Arab Emirates', 'United Kingdom', 'United States', 'Canada', 'Australia', 'Singapore',
  'Sri Lanka', 'Nepal', 'Bangladesh', 'Pakistan', 'Malaysia', 'New Zealand', 'Ireland', 'Germany', 'France',
  'Saudi Arabia', 'Qatar', 'Oman', 'Kuwait', 'Bahrain', 'South Africa', 'Kenya',
];

export type ChapterKey = 'selection' | 'outline' | 'details' | 'contact' | 'review';
export const CHAPTERS: { key: ChapterKey; name: string }[] = [
  { key: 'selection', name: 'Your selection' },
  { key: 'outline', name: 'The outline' },
  { key: 'details', name: 'Travel details' },
  { key: 'contact', name: 'Contact' },
  { key: 'review', name: 'Review' },
];

export type ScreenId = 'selection' | 'route' | 'origin' | 'dates' | 'travellers' | 'passport' | 'visa' | 'flights' | 'stay' | 'contact' | 'review';
export type Errors = Record<string, string>;

const trim = (s: unknown, max = 400) => (typeof s === 'string' ? s.trim().slice(0, max) : '');
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const validDate = (s: string) => ISO.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));
const addYears = (iso: string, n: number) => `${Number(iso.slice(0, 4)) + n}${iso.slice(4)}`;
const label = <V extends string>(list: Choice<V>[], v: string | undefined) => list.find((c) => c.value === v)?.label;

function fmtDate(iso: string) {
  const d = new Date(iso + 'T00:00:00Z');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
export function dateRange(start: string, end: string) {
  const nights = Math.round((Date.parse(end) - Date.parse(start)) / 86400000);
  return `${fmtDate(start)} – ${fmtDate(end)}${nights > 0 ? ` · ${nights} night${nights === 1 ? '' : 's'}` : ''}`;
}

export type Screen = {
  id: ScreenId;
  chapter: ChapterKey;
  /** The question as asked. */
  title: (ctx: Context) => string;
  applies: (a: Answers, ctx: Context) => boolean;
  /** Required answers missing or invalid, keyed by field name. Empty when the screen can be left. */
  validate: (a: Answers, ctx: Context) => Errors;
  /** One or more short lines for the trip sheet and the review. Empty when nothing has been answered. */
  summary: (a: Answers, ctx: Context) => string[];
};

const placeNames = (ctx: Context) => {
  const n = ctx.places.map((p) => p.name);
  return n.length <= 1 ? n.join('') : `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`;
};

export const SCREENS: Screen[] = [
  {
    id: 'selection', chapter: 'selection',
    title: () => 'Your selection',
    applies: () => true,
    validate: (_a, ctx) => (ctx.places.length ? {} : { selection: 'Add at least one activity to My Trip first.' }),
    summary: (_a, ctx) => (ctx.places.length ? [placeNames(ctx)] : []),
  },
  {
    id: 'route', chapter: 'selection',
    title: (ctx) => `How do ${placeNames(ctx)} fit together?`,
    applies: (_a, ctx) => ctx.places.length > 1,
    validate: (a) => (a.route?.mode && label(ROUTE, a.route.mode) ? {} : { 'route.mode': 'Choose one, or "order not decided".' }),
    summary: (a, ctx) => {
      if (!a.route?.mode) return [];
      const line = a.route.mode === 'ordered' ? `In this order: ${ctx.places.map((p) => p.name).join(' → ')}` : label(ROUTE, a.route.mode)!;
      return [line, ...(a.route.note ? [`“${a.route.note}”`] : [])];
    },
  },
  {
    id: 'origin', chapter: 'outline',
    title: () => 'Where would you travel from?',
    applies: () => true,
    validate: (a) => (trim(a.origin, 120).length >= 2 ? {} : { origin: 'Type the city you would leave from.' }),
    summary: (a) => (a.origin ? [`From ${a.origin}`] : []),
  },
  {
    id: 'dates', chapter: 'outline',
    title: () => 'When are you thinking of travelling?',
    applies: () => true,
    validate: (a, ctx) => {
      const d = a.dates ?? {};
      if (!d.mode || !label(DATE_MODES, d.mode)) return { 'dates.mode': 'Choose one of the three.' };
      if (d.mode === 'flexible' && trim(d.roughly, 160).length < 2) return { 'dates.roughly': 'Say roughly when, for example “late October, about ten days”.' };
      if (d.mode !== 'exact') return {};
      const e: Errors = {};
      if (!d.start || !validDate(d.start)) e['dates.start'] = 'Enter the first day of the trip.';
      else if (d.start < ctx.today) e['dates.start'] = 'The first day is in the past.';
      else if (d.start > addYears(ctx.today, 3)) e['dates.start'] = 'Choose a date within the next three years.';
      if (!d.end || !validDate(d.end)) e['dates.end'] = 'Enter the last day of the trip.';
      else if (d.start && validDate(d.start) && d.end < d.start) e['dates.end'] = 'The last day is before the first.';
      return e;
    },
    summary: (a) => {
      const d = a.dates;
      if (!d?.mode) return [];
      if (d.mode === 'exact' && d.start && d.end) return [dateRange(d.start, d.end)];
      if (d.mode === 'flexible' && d.roughly) return [`Roughly: ${d.roughly}`];
      if (d.mode === 'undecided') return ['Dates not decided'];
      return [];
    },
  },
  {
    id: 'travellers', chapter: 'outline',
    title: () => 'Who is travelling?',
    applies: () => true,
    validate: (a) => {
      const t = a.travellers ?? {};
      const e: Errors = {};
      if (!Number.isInteger(t.adults) || t.adults! < 1 || t.adults! > 20) e['travellers.adults'] = 'At least one adult, up to twenty.';
      if (t.children !== undefined && (!Number.isInteger(t.children) || t.children < 0 || t.children > 10)) e['travellers.children'] = 'Between none and ten children.';
      return e;
    },
    summary: (a) => {
      const t = a.travellers;
      if (!t?.adults) return [];
      const kids = t.children ?? 0;
      return [`${t.adults} adult${t.adults === 1 ? '' : 's'}${kids ? `, ${kids} child${kids === 1 ? '' : 'ren'}${t.ages ? ` (${t.ages})` : ''}` : ', no children'}`];
    },
  },
  {
    id: 'passport', chapter: 'details',
    title: () => 'Which passport will you travel on?',
    applies: () => true,
    validate: (a) => {
      const p = a.passport ?? {};
      const e: Errors = {};
      if (p.mixed) { if (trim(p.note, 300).length < 2) e['passport.note'] = 'Say which passports the group holds.'; }
      else if (trim(p.country, 80).length < 2) e['passport.country'] = 'Type the country that issued the passport.';
      if (!p.mixed && trim(p.country, 80).length >= 2) {
        if (p.livesThere !== 'yes' && p.livesThere !== 'no') e['passport.livesThere'] = 'Choose yes or no.';
        else if (p.livesThere === 'no' && trim(p.residence, 80).length < 2) e['passport.residence'] = 'Type the country you live in.';
      }
      return e;
    },
    summary: (a) => {
      const p = a.passport;
      if (!p) return [];
      if (p.mixed && p.note) return [`Passports: ${p.note}`];
      if (!p.country) return [];
      return [`${p.country} passport`, ...(p.livesThere === 'no' && p.residence ? [`Lives in ${p.residence}`] : p.livesThere === 'yes' ? [`Lives in ${p.country}`] : [])];
    },
  },
  {
    id: 'visa', chapter: 'details',
    title: (ctx) => (ctx.places.length > 1 ? 'Where do you stand on visas?' : `Where do you stand on a visa for ${ctx.places[0]?.name ?? 'this trip'}?`),
    applies: (_a, ctx) => ctx.places.length > 0,
    validate: (a, ctx) => {
      const e: Errors = {};
      for (const p of ctx.places) if (!label(VISA, a.visa?.[p.slug] ?? '')) e[`visa.${p.slug}`] = `Choose one for ${p.name}, or “Not sure”.`;
      return e;
    },
    summary: (a, ctx) => ctx.places.filter((p) => a.visa?.[p.slug]).map((p) => `${ctx.places.length > 1 ? p.name + ': ' : 'Visa: '}${label(VISA, a.visa![p.slug])!.replace(/^I already have one$/, 'already has one').replace(/^I'll need one$/, 'will need one').toLowerCase()}`),
  },
  {
    id: 'flights', chapter: 'details',
    title: () => 'Should the planner look at flights?',
    applies: () => true,
    validate: (a) => {
      const f = a.flights ?? {};
      if (!f.want || !label(FLIGHTS, f.want)) return { 'flights.want': 'Choose one, or “Not sure yet”.' };
      if (f.want === 'no') return {};
      const e: Errors = {};
      if (!f.airline || !label(AIRLINES, f.airline)) e['flights.airline'] = 'Choose one, or “No preference”.';
      else if (f.airline === 'other' && trim(f.airlineOther, 80).length < 2) e['flights.airlineOther'] = 'Type the airline.';
      if (!f.cabin || !label(CABINS, f.cabin)) e['flights.cabin'] = 'Choose one, or “No preference”.';
      return e;
    },
    summary: (a) => {
      const f = a.flights;
      if (!f?.want) return [];
      if (f.want === 'no') return ['Arranging own flights'];
      const airline = f.airline === 'other' ? f.airlineOther : f.airline === 'none' ? 'any airline' : f.airline;
      const cabin = f.cabin === 'none' ? 'any cabin' : label(CABINS, f.cabin)?.toLowerCase();
      return [`${f.want === 'yes' ? 'Flights' : 'Flights maybe'}${airline ? ` · ${airline}` : ''}${cabin ? ` · ${cabin}` : ''}`];
    },
  },
  {
    id: 'stay', chapter: 'details',
    title: () => 'What standard of stay suits you?',
    applies: () => true,
    validate: (a) => (a.stay?.level && label(STAYS, a.stay.level) ? {} : { 'stay.level': 'Choose one, or “No preference”.' }),
    summary: (a) => {
      if (!a.stay?.level) return [];
      const s = STAYS.find((c) => c.value === a.stay!.level)!;
      return [`Stay: ${s.value === 'none' ? 'no preference' : `${s.label.toLowerCase()} (${s.hint!.toLowerCase()})`}`, ...(a.stay.note ? [`“${a.stay.note}”`] : [])];
    },
  },
  {
    id: 'contact', chapter: 'contact',
    title: () => 'How should the planner reach you?',
    applies: () => true,
    validate: (a) => {
      const c = a.contact ?? {};
      const e: Errors = {};
      if (trim(c.name, 120).length < 2) e['contact.name'] = 'Enter your name.';
      if (!/^\+\d{1,4}$/.test(trim(c.dial, 6))) e['contact.dial'] = 'Enter a country code, such as +91.';
      const digits = trim(c.phone, 30).replace(/[\s\-().]/g, '');
      if (!/^\d{6,14}$/.test(digits)) e['contact.phone'] = 'Enter the phone number, digits only, without the country code.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trim(c.email, 200))) e['contact.email'] = 'Enter an email address, like name@example.com.';
      return e;
    },
    summary: (a) => {
      const c = a.contact;
      if (!c?.name) return [];
      return [c.name, [c.dial && c.phone ? `${c.dial} ${c.phone}` : '', c.email ?? ''].filter(Boolean).join(' · ')].filter(Boolean);
    },
  },
  {
    id: 'review', chapter: 'review',
    title: () => 'Review your trip enquiry',
    applies: () => true,
    validate: () => ({}),
    summary: () => [],
  },
];

export const screen = (id: ScreenId) => SCREENS.find((s) => s.id === id)!;
export const path = (a: Answers, ctx: Context) => SCREENS.filter((s) => s.applies(a, ctx));

/** Every required answer across the applicable screens, keyed by screen. */
export function validateAll(a: Answers, ctx: Context): Partial<Record<ScreenId, Errors>> {
  const out: Partial<Record<ScreenId, Errors>> = {};
  for (const s of path(a, ctx)) {
    const e = s.validate(a, ctx);
    if (Object.keys(e).length) out[s.id] = e;
  }
  return out;
}

/** A copy of the answers containing only fields that apply, trimmed to their limits. Unknown keys are dropped. */
export function clean(a: Answers, ctx: Context): Answers {
  const out: Answers = {};
  const t = (s: unknown, n = 300) => trim(s, n) || undefined;
  if (ctx.places.length > 1 && a.route?.mode) out.route = { mode: a.route.mode, note: t(a.route.note, 500) };
  out.origin = t(a.origin, 120);
  if (a.dates?.mode === 'exact') out.dates = { mode: 'exact', start: t(a.dates.start, 10), end: t(a.dates.end, 10) };
  else if (a.dates?.mode === 'flexible') out.dates = { mode: 'flexible', roughly: t(a.dates.roughly, 160) };
  else if (a.dates?.mode === 'undecided') out.dates = { mode: 'undecided' };
  if (a.travellers) {
    const kids = Number(a.travellers.children ?? 0);
    out.travellers = { adults: Number(a.travellers.adults), children: kids, ages: kids > 0 ? t(a.travellers.ages, 120) : undefined };
  }
  if (a.passport) {
    out.passport = a.passport.mixed
      ? { mixed: true, note: t(a.passport.note, 300) }
      : { country: t(a.passport.country, 80), livesThere: a.passport.livesThere, residence: a.passport.livesThere === 'no' ? t(a.passport.residence, 80) : undefined };
  }
  if (a.visa) out.visa = Object.fromEntries(ctx.places.map((p) => [p.slug, a.visa?.[p.slug]]).filter(([, v]) => v));
  if (a.flights?.want) {
    out.flights = a.flights.want === 'no' ? { want: 'no' } : {
      want: a.flights.want, airline: a.flights.airline, cabin: a.flights.cabin,
      airlineOther: a.flights.airline === 'other' ? t(a.flights.airlineOther, 80) : undefined,
    };
  }
  if (a.stay?.level) out.stay = { level: a.stay.level, note: t(a.stay.note, 300) };
  if (a.contact) out.contact = { name: t(a.contact.name, 120), dial: t(a.contact.dial, 6), phone: t(a.contact.phone, 30), email: t(a.contact.email, 200), note: t(a.contact.note, 2000) };
  return JSON.parse(JSON.stringify(out));
}

export function todayISO(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
