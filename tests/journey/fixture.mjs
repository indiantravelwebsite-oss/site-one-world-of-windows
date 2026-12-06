// The test selection, read from the committed catalogue snapshots: real activity rows only.
// Four destinations, including the catalogue's longest activity name, and one row the catalogue marks inactive.
import fs from 'node:fs';
const root = new URL('../../src/data/', import.meta.url);
const A = JSON.parse(fs.readFileSync(new URL('activities.snapshot.json', root)));
const D = Object.fromEntries(JSON.parse(fs.readFileSync(new URL('destinations.snapshot.json', root))).map((d) => [d.slug, d]));
const row = (a) => ({ id: a.id, slug: a.destination_id, name: a.name, dest: D[a.destination_id].name, country: D[a.destination_id].country, img: a.image_url, price: a.price, currency: a.currency });
const pick = (slug, part) => row(A.find((a) => a.is_active && a.destination_id === slug && a.name.toLowerCase().includes(part.toLowerCase())));
const longest = A.filter((a) => a.is_active).sort((a, b) => b.name.length - a.name.length)[0];
export const fixture = {
  selection: [pick('turkey', 'Bosphorus'), pick('turkey', 'Topkap'), pick('japan', ''), pick('bali', ''), row(longest)],
  inactive: A.find((a) => !a.is_active).id,
};
export async function launch(E) {
  const pw = await import('playwright');
  const engine = pw[E.BROWSER || 'chromium'];
  return engine.launch(E.CHROME ? { executablePath: E.CHROME } : {});
}
