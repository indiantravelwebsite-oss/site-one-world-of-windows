/**
 * Enquiry intake: the record an enquiry becomes, its mapping onto the existing AtlasDore
 * `trip_requests` / `trip_request_activities` tables, and the write itself.
 *
 * The write is not connected: this site has no write credential and no safe test database for
 * enquiries. writeEnquiry() therefore reports "unavailable" and nothing is stored or sent. A visitor
 * is told so, and their draft stays on their device.
 */
import { ENQUIRY_SCHEMA, AIRLINES, CABINS, STAYS, VISA, type Answers } from './trip-questions';
import type { Resolved } from './resolve';

export type EnquiryRecord = {
  schema: typeof ENQUIRY_SCHEMA;
  draftId: string;
  receivedAt: string;
  destinations: { slug: string; name: string; country: string }[];
  activities: { id: string; slug: string; name: string }[];
  answers: Answers;
};

export function buildRecord(draftId: string, r: Resolved, answers: Answers): EnquiryRecord {
  return {
    schema: ENQUIRY_SCHEMA,
    draftId,
    receivedAt: new Date().toISOString(),
    destinations: r.places.map((d) => ({ slug: d.slug, name: d.name, country: d.country })),
    activities: r.activities.map((a) => ({ id: a.id, slug: a.destination.slug, name: a.name })),
    answers,
  };
}

const label = (list: { value: string; label: string }[], v?: string) => list.find((c) => c.value === v)?.label ?? '';

/**
 * The closest fit to the AtlasDore `trip_requests` row. That table cannot hold this enquiry without
 * loss: its dates are NOT NULL (flexible or undecided dates have no value), it has one destination
 * column, one nationality and one visa status, and no place for residence, children's ages, route,
 * stay notes or the free-text note. Those land in `unmapped`, which needs a column (for example a
 * jsonb `details`) before intake can use this table.
 */
export function toTripRequest(rec: EnquiryRecord) {
  const a = rec.answers;
  const visas = rec.destinations.map((d) => `${d.name}: ${label(VISA, a.visa?.[d.slug])}`).join('; ');
  return {
    trip_requests: {
      origin: a.origin ?? '',
      destination: rec.destinations.map((d) => d.name).join(' → ').slice(0, 160),
      nationality: (a.passport?.mixed ? 'Mixed passports' : a.passport?.country ?? '').slice(0, 120),
      start_date: a.dates?.mode === 'exact' ? a.dates.start ?? null : null,
      end_date: a.dates?.mode === 'exact' ? a.dates.end ?? null : null,
      adults: a.travellers?.adults ?? 1,
      kids: a.travellers?.children ?? 0,
      airline_preference: a.flights?.want === 'no' ? 'Own arrangements' : a.flights?.airline === 'other' ? a.flights.airlineOther ?? '' : label(AIRLINES, a.flights?.airline),
      hotel_preference: label(STAYS, a.stay?.level),
      flight_class: a.flights?.want === 'no' ? 'Own arrangements' : label(CABINS, a.flights?.cabin),
      visa_status: visas.slice(0, 60),
      passenger_name: a.contact?.name ?? '',
      email: a.contact?.email ?? '',
      phone_country_code: a.contact?.dial ?? '',
      phone_number: (a.contact?.phone ?? '').replace(/[\s\-().]/g, ''),
      status: 'new',
    },
    trip_request_activities: rec.activities.map((x) => ({ activity_id: x.id })),
    unmapped: {
      dates: a.dates?.mode === 'exact' ? undefined : a.dates,
      route: a.route,
      children_ages: a.travellers?.ages,
      residence: a.passport?.livesThere === 'no' ? a.passport.residence : undefined,
      passports_note: a.passport?.mixed ? a.passport.note : undefined,
      visa_by_destination: a.visa,
      flights_wanted: a.flights?.want,
      stay_note: a.stay?.note,
      note: a.contact?.note,
    },
  };
}

export type WriteResult = { ok: true; reference: string } | { ok: false; reason: 'unavailable' };

/** Durable write of an enquiry. Not connected: see the comment at the top of this file. */
export async function writeEnquiry(_rec: EnquiryRecord): Promise<WriteResult> {
  return { ok: false, reason: 'unavailable' };
}
