import type { APIRoute } from 'astro';
import { ENQUIRY_SCHEMA, validateAll, clean, todayISO, type Answers } from '../../lib/trip-questions';
import { resolveSelection, ID } from '../../lib/resolve';
import { buildRecord, writeEnquiry } from '../../lib/intake';

/**
 * Trip enquiry intake. The only route by which an enquiry leaves the visitor's device, and only
 * when they press "Send trip enquiry". Validates the shape, resolves every activity against the
 * catalogue (client names and prices are ignored), checks every required answer with the same
 * rules as the builder, then asks intake to store it. Success (201) is returned only when intake
 * confirms a durable write; without an intake connection a valid enquiry receives 503. Sends are
 * rate-limited per address at the edge (ENQUIRY_LIMIT) when the binding exists.
 */
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

async function limited(request: Request): Promise<boolean> {
  try {
    const { env } = await import('cloudflare:workers');
    const limiter = (env as { ENQUIRY_LIMIT?: { limit(o: { key: string }): Promise<{ success: boolean }> } }).ENQUIRY_LIMIT;
    if (!limiter) { console.warn('rate limit: ENQUIRY_LIMIT binding not found'); return false; }
    const key = request.headers.get('cf-connecting-ip') ?? 'unknown';
    return !(await limiter.limit({ key })).success;
  } catch (e) {
    console.warn('rate limit check failed', (e as Error).message);
    return false;
  }
}

export const POST: APIRoute = async ({ request, url }) => {
  if (await limited(request)) return json(429, { ok: false, code: 'rate_limited', message: 'Too many enquiries from this connection in a short time. Wait a minute and send again; your answers are kept.' });
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== url.host) return json(403, { ok: false, code: 'forbidden', message: 'Enquiries are accepted from this site only.' });
  if (!(request.headers.get('content-type') ?? '').includes('application/json')) return json(415, { ok: false, code: 'bad_request', message: 'Expected JSON.' });
  const text = await request.text();
  if (text.length > 32_000) return json(413, { ok: false, code: 'bad_request', message: 'The enquiry is too large.' });

  let body: { schema?: string; draftId?: string; items?: unknown; order?: unknown; answers?: Answers };
  try { body = JSON.parse(text); } catch { return json(400, { ok: false, code: 'bad_request', message: 'The enquiry could not be read.' }); }
  if (body.schema !== ENQUIRY_SCHEMA) return json(400, { ok: false, code: 'bad_request', message: 'This page is out of date. Reload it; your answers are kept.' });
  const draftId = typeof body.draftId === 'string' && /^[\w-]{8,64}$/.test(body.draftId) ? body.draftId : null;
  const ids = Array.isArray(body.items) ? body.items.filter((i): i is string => typeof i === 'string' && ID.test(i)) : [];
  const order = Array.isArray(body.order) ? body.order.filter((s): s is string => typeof s === 'string').slice(0, 60) : [];
  if (!draftId || !ids.length || typeof body.answers !== 'object' || !body.answers) {
    return json(400, { ok: false, code: 'bad_request', message: 'The enquiry is missing its activities or answers.' });
  }

  const resolved = await resolveSelection(ids, order);
  if (resolved.unavailable.length) {
    return json(409, { ok: false, code: 'items_unavailable', unavailable: resolved.unavailable, message: 'Some activities in My Trip are no longer available.' });
  }
  const ctx = { places: resolved.places.map((d) => ({ slug: d.slug, name: d.name })), today: todayISO(new Date(Date.now() - 86_400_000)) };
  const answers = clean(body.answers, ctx);
  const errors = validateAll(answers, ctx);
  if (Object.keys(errors).length) return json(422, { ok: false, code: 'invalid', errors, message: 'Some answers need attention.' });

  const result = await writeEnquiry(buildRecord(draftId, resolved, answers));
  if (!result.ok && result.reason === 'unavailable') {
    return json(503, { ok: false, code: 'intake_unavailable', message: 'Enquiries are not being received yet. Nothing was sent, and your trip is saved on this device.' });
  }
  if (!result.ok) {
    return json(502, { ok: false, code: 'intake_failed', message: 'The enquiry could not be saved just now. Nothing was sent; your answers are kept, so you can try again in a little while.' });
  }
  return json(201, { ok: true, reference: result.reference });
};
