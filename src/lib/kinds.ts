/**
 * The homepage's "Things to do": per kind, three activities from three places. Places with a curated
 * photograph first, names that fit a line or two, then by place name, so the same catalogue always
 * gives the same three.
 */
import { listAllActivities, listDestinations, type Activity } from './catalogue';
import { THEMES, themesOf } from './activity';
import { PHOTOS } from './images';

export type Kind = { key: string; name: string; blurb: string; count: number; places: number; picks: Activity[] };

// Ranking 589 activities on every request cost 20-60 ms of server time before the homepage could be
// sent (and Back to the homepage waits for it). The result only changes with the catalogue, so it is
// kept for five minutes per server instance.
let cached: { at: number; value: Promise<{ kinds: Kind[]; total: number; places: number }> } | null = null;
const TTL = 5 * 60_000;

export function homeKinds(): Promise<{ kinds: Kind[]; total: number; places: number }> {
  if (!cached || Date.now() - cached.at > TTL) {
    const value = computeKinds();
    cached = { at: Date.now(), value };
    value.catch(() => { cached = null; });
  }
  return cached.value;
}

async function computeKinds(): Promise<{ kinds: Kind[]; total: number; places: number }> {
  const [activities, destinations] = await Promise.all([listAllActivities(), listDestinations()]);
  const dest = new Map(destinations.map((d) => [d.slug, d]));
  const live = activities.filter((a) => dest.has(a.destination_id));
  const kinds = THEMES.map((t) => {
    const list = live.filter((a) => themesOf(a.name).includes(t.key));
    const ranked = [...list].sort((a, b) =>
      Number(!!PHOTOS[b.destination_id]) - Number(!!PHOTOS[a.destination_id]) ||
      Number(b.name.length <= 70) - Number(a.name.length <= 70) ||
      dest.get(a.destination_id)!.name.localeCompare(dest.get(b.destination_id)!.name) || a.name.localeCompare(b.name));
    const seen = new Set<string>();
    const picks = ranked.filter((a) => a.image_url && !seen.has(a.destination_id) && (seen.add(a.destination_id), true)).slice(0, 3);
    return { key: t.key, name: t.name, blurb: t.blurb, count: list.length, places: new Set(list.map((a) => a.destination_id)).size, picks };
  }).filter((k) => k.picks.length === 3);
  return { kinds, total: live.length, places: destinations.length };
}
