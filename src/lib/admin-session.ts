/**
 * Password sign-in for /admin, used while Cloudflare Access is not in front of it.
 * One password (Worker secret ADMIN_PASSWORD, at least MIN_LENGTH characters). A correct password
 * earns a cookie holding its expiry and an HMAC-SHA256 signature; the signing key is derived from
 * the password, so changing the password signs everyone out. No WebCrypto key leaves this module.
 */
export const MIN_LENGTH = 16;
export const SESSION_HOURS = 12;
export const COOKIE = '__Host-vt-admin';

const enc = new TextEncoder();
const b64 = (u8: Uint8Array) => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function hmac(key: string, data: string): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(data)));
}

function same(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}

/** The password is usable: set and long enough. A short one keeps /admin closed. */
export const usable = (secret: string | undefined): secret is string => !!secret && secret.length >= MIN_LENGTH;

/** Compares through HMAC so the time taken does not depend on where the strings differ. */
export async function passwordMatches(given: string, secret: string | undefined): Promise<boolean> {
  if (!usable(secret)) return false;
  return same(await hmac('vt-admin-compare', given), await hmac('vt-admin-compare', secret));
}

const signingKey = (secret: string) => `vt-admin-session:${secret}`;

export async function issue(secret: string, now = Date.now()): Promise<string> {
  const exp = String(Math.floor(now / 1000) + SESSION_HOURS * 3600);
  return `${exp}.${b64(await hmac(signingKey(secret), exp))}`;
}

export async function valid(cookie: string | undefined, secret: string | undefined, now = Date.now()): Promise<boolean> {
  if (!cookie || !usable(secret)) return false;
  const m = /^(\d{1,12})\.([A-Za-z0-9_-]{43})$/.exec(cookie);
  if (!m) return false;
  if (Number(m[1]) <= Math.floor(now / 1000)) return false;
  return same(enc.encode(m[2]), enc.encode(b64(await hmac(signingKey(secret), m[1]))));
}

export const cookieHeader = (value: string) =>
  `${COOKIE}=${value}; Path=/; Max-Age=${SESSION_HOURS * 3600}; HttpOnly; Secure; SameSite=Strict`;
export const clearCookie = () => `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;
