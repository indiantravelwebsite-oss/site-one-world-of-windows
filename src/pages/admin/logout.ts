import type { APIRoute } from 'astro';
import { clearCookie } from '../../lib/admin-session';

export const prerender = false;

export const POST: APIRoute = ({ request, url }) => {
  const origin = request.headers.get('origin');
  if (!origin || new URL(origin).host !== url.host) return new Response('Forbidden', { status: 403 });
  return new Response(null, { status: 303, headers: { Location: '/admin/login', 'Set-Cookie': clearCookie() } });
};
