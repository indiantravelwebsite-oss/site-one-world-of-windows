import type { APIRoute } from 'astro';

/**
 * Enquiry intake. Storage is not connected yet: the site has no write credential for a database.
 * Until it does, the endpoint says so honestly instead of pretending to send.
 */
export const POST: APIRoute = async () => {
  return new Response(
    JSON.stringify({ ok: false, message: 'Enquiries are not being received yet. This part of the site is still being connected.' }),
    { status: 503, headers: { 'Content-Type': 'application/json' } },
  );
};
