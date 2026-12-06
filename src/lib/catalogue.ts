/**
 * Catalogue access. Reads destinations and activities from the travel-dreams Neon database
 * when DATABASE_URL is configured, otherwise from the read-only snapshot under src/data/.
 * Nothing here writes to the database.
 */
import { DATABASE_URL } from 'astro:env/server';
import destinationsSnapshot from '../data/destinations.snapshot.json';
import activitiesSnapshot from '../data/activities.snapshot.json';
import { priceLabel } from './activity';

export type Destination = {
  id: string;
  slug: string;
  name: string;
  country: string;
  tag: string | null;
  tagline: string | null;
  description: string | null;
  image_url: string;
  highlights: string[];
  best_time: string | null;
  currency: string | null;
  language: string | null;
  categories: string[];
  category_blocks: { name: string; items: string[] }[];
  personas: { title: string; blurb: string }[];
  is_active: boolean;
};

export type Activity = {
  id: string;
  destination_id: string;
  name: string;
  description: string;
  price: string;
  currency: string;
  review_count: number;
  image_url: string;
  is_active: boolean;
};

type Sql = ReturnType<typeof import('@neondatabase/serverless').neon>;
let sqlClient: Sql | null = null;

async function sql(): Promise<Sql | null> {
  if (!DATABASE_URL) return null;
  if (!sqlClient) {
    const { neon } = await import('@neondatabase/serverless');
    sqlClient = neon(DATABASE_URL);
  }
  return sqlClient;
}

const allSnapshotActivities = activitiesSnapshot as Activity[];
const snapshotDestinations = (destinationsSnapshot as Destination[]).filter((d) => d.is_active);
const snapshotActivities = allSnapshotActivities.filter((a) => a.is_active);

export async function listDestinations(): Promise<Destination[]> {
  const db = await sql();
  if (db) {
    const rows = await db`select * from destinations where is_active order by name`;
    return rows as Destination[];
  }
  return [...snapshotDestinations].sort((a, b) => a.name.localeCompare(b.name));
}

export async function getDestination(slug: string): Promise<Destination | null> {
  const key = slug.trim().toLowerCase();
  const db = await sql();
  if (db) {
    const rows = await db`select * from destinations where slug = ${key} and is_active limit 1`;
    return (rows[0] as Destination) ?? null;
  }
  return snapshotDestinations.find((d) => d.slug === key) ?? null;
}

export async function listDestinationsBySlugs(slugs: string[]): Promise<Destination[]> {
  const all = await listDestinations();
  const order = new Map(slugs.map((s, i) => [s, i]));
  return all.filter((d) => order.has(d.slug)).sort((a, b) => order.get(a.slug)! - order.get(b.slug)!);
}

export async function listActivities(destinationSlug: string, limit = 48): Promise<Activity[]> {
  const db = await sql();
  if (db) {
    const rows = await db`select * from activities where destination_id = ${destinationSlug} and is_active
      order by review_count desc, (price = 0), price, name limit ${limit}`;
    return rows as Activity[];
  }
  return snapshotActivities
    .filter((a) => a.destination_id === destinationSlug)
    .sort(sortActivities)
    .slice(0, limit);
}

export async function getActivity(id: string): Promise<Activity | null> {
  const db = await sql();
  if (db) {
    const rows = await db`select * from activities where id = ${id} and is_active limit 1`;
    return (rows[0] as Activity) ?? null;
  }
  return snapshotActivities.find((a) => a.id === id) ?? null;
}

export async function getActivitiesByIds(ids: string[]): Promise<Activity[]> {
  if (!ids.length) return [];
  const db = await sql();
  if (db) {
    const rows = await db`select * from activities where id = any(${ids}) and is_active`;
    return rows as Activity[];
  }
  const set = new Set(ids);
  return snapshotActivities.filter((a) => set.has(a.id));
}

/** Activities by id whatever their state, so callers can tell an inactive row from a missing one. */
export async function getActivitiesByIdsAnyState(ids: string[]): Promise<Activity[]> {
  if (!ids.length) return [];
  const db = await sql();
  if (db) {
    const rows = await db`select * from activities where id = any(${ids})`;
    return rows as Activity[];
  }
  const set = new Set(ids);
  return allSnapshotActivities.filter((a) => set.has(a.id));
}

/** Every active activity, for the experiences page. */
export async function listAllActivities(): Promise<Activity[]> {
  const db = await sql();
  if (db) {
    const rows = await db`select * from activities where is_active order by destination_id, name`;
    return rows as Activity[];
  }
  return [...snapshotActivities].sort((a, b) => a.destination_id.localeCompare(b.destination_id) || a.name.localeCompare(b.name));
}

/** Activity counts per destination slug, for index pages. */
export async function activityCounts(): Promise<Map<string, number>> {
  const db = await sql();
  const counts = new Map<string, number>();
  if (db) {
    const rows = (await db`select destination_id, count(*)::int as n from activities where is_active group by destination_id`) as {
      destination_id: string;
      n: number;
    }[];
    for (const r of rows) counts.set(r.destination_id, r.n);
    return counts;
  }
  for (const a of snapshotActivities) counts.set(a.destination_id, (counts.get(a.destination_id) ?? 0) + 1);
  return counts;
}

function sortActivities(a: Activity, b: Activity) {
  if (b.review_count !== a.review_count) return b.review_count - a.review_count;
  const pa = Number(a.price), pb = Number(b.price);
  if ((pa === 0) !== (pb === 0)) return pa === 0 ? 1 : -1;
  if (pa !== pb) return pa - pb;
  return a.name.localeCompare(b.name);
}

/** Kept for older imports: an honest starting-price label (see src/lib/activity.ts). */
export function formatPrice(price: string | number, currency: string): string {
  return priceLabel(price, currency).text;
}

export function dataSource(): 'neon' | 'snapshot' {
  return DATABASE_URL ? 'neon' : 'snapshot';
}
