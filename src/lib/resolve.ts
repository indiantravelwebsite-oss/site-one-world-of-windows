/**
 * Server-side resolution of a My Trip selection: activity IDs to active catalogue rows and their
 * destinations. Names, prices and photos always come from here, never from the browser.
 */
import { getActivitiesByIdsAnyState, listDestinations, type Activity, type Destination } from './catalogue';

export const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type Unavailable = { id: string; reason: 'inactive' | 'missing'; name?: string; slug?: string };
export type Resolved = {
  activities: (Activity & { destination: Destination })[];
  unavailable: Unavailable[];
  /** Destinations of the resolved activities: the requested order first, then the rest by first appearance. */
  places: Destination[];
};

export async function resolveSelection(ids: string[], order: string[] = []): Promise<Resolved> {
  const unique = [...new Set(ids.filter((i) => ID.test(i)).map((i) => i.toLowerCase()))].slice(0, 60);
  const [rows, destinations] = await Promise.all([getActivitiesByIdsAnyState(unique), listDestinations()]);
  const dest = new Map(destinations.map((d) => [d.slug, d]));
  const byId = new Map(rows.map((r) => [r.id.toLowerCase(), r]));
  const activities: Resolved['activities'] = [];
  const unavailable: Unavailable[] = [];
  for (const id of unique) {
    const row = byId.get(id);
    const d = row ? dest.get(row.destination_id) : undefined;
    if (!row) unavailable.push({ id, reason: 'missing' });
    else if (!row.is_active || !d) unavailable.push({ id, reason: 'inactive', name: row.name, slug: row.destination_id });
    else activities.push({ ...row, destination: d });
  }
  const seen: string[] = [];
  for (const slug of order) if (activities.some((a) => a.destination.slug === slug) && !seen.includes(slug)) seen.push(slug);
  for (const a of activities) if (!seen.includes(a.destination.slug)) seen.push(a.destination.slug);
  return { activities, unavailable, places: seen.map((s) => dest.get(s)!) };
}
