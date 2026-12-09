/**
 * Enquiry intake: the record an enquiry becomes, and the write to Vectis Travel's own database
 * (db/enquiries.sql). The site's database role may only call submit_enquiry(); it cannot read
 * enquiries. Without INTAKE_DATABASE_URL, writeEnquiry() reports "unavailable", nothing is stored,
 * and the visitor is told so while their draft stays on their device.
 */
import { INTAKE_DATABASE_URL } from 'astro:env/server';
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

export type WriteResult = { ok: true; reference: string } | { ok: false; reason: 'unavailable' | 'failed' };

/** Durable write of an enquiry: one row per draft, returning its reference only after commit. A
 *  retried send of the same draft returns the reference it already has. */
export async function writeEnquiry(rec: EnquiryRecord): Promise<WriteResult> {
  if (!INTAKE_DATABASE_URL) return { ok: false, reason: 'unavailable' };
  try {
    const { neon } = await import('@neondatabase/serverless');
    const sql = neon(INTAKE_DATABASE_URL);
    const rows = await sql`select submit_enquiry(${JSON.stringify(rec)}::jsonb) as reference`;
    const reference = rows[0]?.reference as string | undefined;
    return reference ? { ok: true, reference } : { ok: false, reason: 'failed' };
  } catch (e) {
    console.error('enquiry write failed', (e as Error).message);
    return { ok: false, reason: 'failed' };
  }
}
