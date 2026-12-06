import type { APIRoute } from 'astro';
import { resolveSelection } from '../../lib/resolve';
import { priceLabel, lede } from '../../lib/activity';

/**
 * Read-only: the visitor's selected activity IDs resolved against the catalogue. Reports which IDs
 * are no longer available so My Trip and the builder can say so. Nothing is stored.
 */
export const GET: APIRoute = async ({ url }) => {
  const ids = (url.searchParams.get('ids') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const order = (url.searchParams.get('order') ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const r = await resolveSelection(ids, order);
  const body = {
    items: r.activities.map((a) => ({
      id: a.id, name: a.name, slug: a.destination.slug, dest: a.destination.name, country: a.destination.country,
      img: a.image_url, price: String(a.price), currency: a.currency, priceText: priceLabel(a.price, a.currency).text,
      lede: lede(a.description, 160),
    })),
    unavailable: r.unavailable,
    places: r.places.map((d) => ({ slug: d.slug, name: d.name, country: d.country })),
  };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' } });
};
