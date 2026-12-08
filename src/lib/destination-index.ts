/**
 * Names and slugs of every destination, for the footer's A to Z. Cached per instance for five
 * minutes so a page's chrome never adds a catalogue query to the request it is part of.
 */
import { listDestinations } from './catalogue';

type Entry = { slug: string; name: string };
const TTL = 5 * 60_000;
let cache: { at: number; value: Promise<Entry[]> } | null = null;

export function destinationIndex(): Promise<Entry[]> {
  const now = Date.now();
  if (!cache || now - cache.at > TTL) {
    const value = listDestinations().then((all) => all.map((d) => ({ slug: d.slug, name: d.name })));
    value.catch(() => { cache = null; });
    cache = { at: now, value };
  }
  return cache.value;
}
