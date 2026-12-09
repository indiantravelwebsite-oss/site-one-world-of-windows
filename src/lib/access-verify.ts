/** Verifies a Cloudflare Access token (pure: no configuration, keys are passed in). */
export type Jwk = JsonWebKey & { kid: string };
const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
const text = (s: string) => new TextDecoder().decode(b64url(s));

type Claims = { aud?: string | string[]; exp?: number; iss?: string; email?: string };

/** Checks an Access token: RS256 signature by one of the team's keys, audience, issuer, expiry. */
export async function verifyAccessToken(token: string, team: string, audience: string, getKeys: (team: string) => Promise<Jwk[]>, now = Date.now()): Promise<string | null> {
  const [h, p, sig] = token.split('.');
  if (!h || !p || !sig) return null;
  try {
    const header = JSON.parse(text(h)) as { kid?: string; alg?: string };
    const payload = JSON.parse(text(p)) as Claims;
    if (header.alg !== 'RS256') return null;
    const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!aud.includes(audience)) return null;
    if (!payload.exp || payload.exp * 1000 < now) return null;
    if (payload.iss !== `https://${team}`) return null;
    const jwk = (await getKeys(team)).find((k) => k.kid === header.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(sig), new TextEncoder().encode(`${h}.${p}`));
    return ok && payload.email ? payload.email : null;
  } catch {
    return null;
  }
}

