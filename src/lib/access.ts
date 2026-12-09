/**
 * Who may open /admin. Cloudflare Access sits in front of the page and signs every request it lets
 * through (Cf-Access-Jwt-Assertion); the page checks that signature, the audience and the expiry
 * itself, so a request that reaches the Worker any other way is refused. Fails closed: without the
 * team domain and audience configured, nobody is admitted (except ADMIN_LOCAL on localhost).
 */
import { ACCESS_TEAM_DOMAIN, ACCESS_AUD, ADMIN_LOCAL } from 'astro:env/server';
import { verifyAccessToken, type Jwk } from './access-verify';

let keys: { at: number; list: Jwk[] } | null = null;

async function certs(team: string): Promise<Jwk[]> {
  if (keys && Date.now() - keys.at < 10 * 60_000) return keys.list;
  const res = await fetch(`https://${team}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`certs ${res.status}`);
  const list = ((await res.json()) as { keys: Jwk[] }).keys ?? [];
  keys = { at: Date.now(), list };
  return list;
}

export type Admin = { email: string };

export async function admin(request: Request, url: URL): Promise<Admin | null> {
  if (ADMIN_LOCAL && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')) return { email: 'local' };
  if (!ACCESS_TEAM_DOMAIN || !ACCESS_AUD) return null;
  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token) return null;
  const email = await verifyAccessToken(token, ACCESS_TEAM_DOMAIN, ACCESS_AUD, certs);
  return email ? { email } : null;
}
