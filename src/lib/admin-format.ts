import { path, type Context } from './trip-questions';
import type { Enquiry } from './admin-db';

const IST = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const when = (iso: string | null) => (iso ? IST.format(new Date(iso)) : '');

const LABEL: Record<string, string> = { route: 'Order', origin: 'From', dates: 'Dates', travellers: 'Travellers', passport: 'Passports', visa: 'Visas', flights: 'Flights', stay: 'Stay', contact: 'Contact' };

/** The enquiry's answers in the review step's own words, one group per question. */
export function answerLines(e: Enquiry) {
  const ctx: Context = { places: e.places.map((p) => ({ slug: p.slug, name: p.name })), today: '1970-01-01' };
  return path(e.answers, ctx)
    .filter((s) => s.id !== 'selection' && s.id !== 'review')
    .map((s) => ({ id: s.id, title: LABEL[s.id] ?? s.id, lines: s.summary(e.answers, ctx) }))
    .filter((g) => g.lines.length);
}

export function travellers(e: Enquiry) {
  const t = e.answers.travellers;
  if (!t) return '';
  return [`${t.adults} ${t.adults === 1 ? 'adult' : 'adults'}`, t.children ? `${t.children} ${t.children === 1 ? 'child' : 'children'}` : ''].filter(Boolean).join(', ');
}
export function datesShort(e: Enquiry) {
  return answerLines(e).find((g) => g.id === 'dates')?.lines[0] ?? '';
}
