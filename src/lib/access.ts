/**
 * Who may open /admin. Two ways in, each checked here, both failing closed:
 * - Password sign-in (/admin/login): a signed session cookie (src/lib/admin-session.ts). Open only
 *   while ADMIN_PASSWORD is set and at least 16 characters long.
 * - Cloudflare Access, once set up: Access signs every request it lets through
 *   (Cf-Access-Jwt-Assertion); the signature, audience and expiry are checked here.
 * ADMIN_LOCAL admits localhost only, for development.
 */
import { ACCESS_TEAM_DOMAIN, ACCESS_AUD, ADMIN_LOCAL, ADMIN_PASSWORD } from 'astro:env/server';
import { verifyAccessToken, type Jwk } from './access-verify';
import { COOKIE, valid } from './admin-session';

let keys: { at: number; list: Jwk[] } | null = null;

async function certs(team: string): Promise<Jwk[]> {
  if (keys && Date.now() - keys.at < 10 * 60_000) return keys.list;
  const res = await fetch(`https://${team}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`certs ${res.status}`);
  const list = ((await res.json()) as { keys: Jwk[] }).keys ?? [];
  keys = { at: Date.now(), list };
  return list;
}

function cookie(request: Request, name: string): string | undefined {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return undefined;
}

export type Admin = { email: string; via: 'local' | 'password' | 'access' };

export async function admin(request: Request, url: URL): Promise<Admin | null> {
  if (ADMIN_LOCAL && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')) return { email: 'local', via: 'local' };
  if (await valid(cookie(request, COOKIE), ADMIN_PASSWORD)) return { email: 'Signed in with the admin password', via: 'password' };
  if (!ACCESS_TEAM_DOMAIN || !ACCESS_AUD) return null;
  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token) return null;
  const email = await verifyAccessToken(token, ACCESS_TEAM_DOMAIN, ACCESS_AUD, certs);
  return email ? { email, via: 'access' } : null;
}
