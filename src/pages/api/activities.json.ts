import type { APIRoute } from 'astro';
import { getActivitiesByIds } from '../../lib/catalogue';

/** Read-only: activities by id, for the My Trip page. */
export const GET: APIRoute = async ({ url }) => {
  const ids = (url.searchParams.get('ids') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^[0-9a-f-]{36}$/i.test(s))
    .slice(0, 100);
  const rows = await getActivitiesByIds(ids);
  const slim = rows.map(({ id, destination_id, name, price, currency, image_url }) => ({ id, destination_id, name, price, currency, image_url }));
  return new Response(JSON.stringify(slim), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, max-age=60' },
  });
};
