// Access token check: valid, forged, expired, wrong audience, wrong issuer, unknown key, no email.
// Run: node --experimental-strip-types tests/unit/access.test.mjs
import { verifyAccessToken } from '../../src/lib/access-verify.ts';
const team = 'vectis.cloudflareaccess.com', aud = 'aud-123';
const pair = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const other = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
const pub = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'k1' };
const keys = async () => [pub];
const b64 = (u8) => Buffer.from(u8).toString('base64url');
async function token(claims, { key = pair.privateKey, kid = 'k1', alg = 'RS256' } = {}) {
  const h = b64(new TextEncoder().encode(JSON.stringify({ alg, kid })));
  const p = b64(new TextEncoder().encode(JSON.stringify(claims)));
  const sig = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${h}.${p}`)));
  return `${h}.${p}.${b64(sig)}`;
}
const good = { aud: [aud], iss: `https://${team}`, exp: Math.floor(Date.now() / 1000) + 600, email: 'admin@vectistravel.in' };
const cases = [
  ['valid token', await token(good), 'admin@vectistravel.in'],
  ['signed by another key', await token(good, { key: other.privateKey }), null],
  ['expired', await token({ ...good, exp: Math.floor(Date.now() / 1000) - 5 }), null],
  ['wrong audience', await token({ ...good, aud: ['someone-else'] }), null],
  ['wrong issuer', await token({ ...good, iss: 'https://evil.cloudflareaccess.com' }), null],
  ['unknown key id', await token(good, { kid: 'k9' }), null],
  ['no email', await token({ ...good, email: undefined }), null],
  ['alg none', (await token(good, { alg: 'none' })), null],
  ['tampered payload', (await token(good)).replace(/^([^.]+)\.[^.]+/, (m, h) => `${h}.${b64(new TextEncoder().encode(JSON.stringify({ ...good, email: 'attacker@x.com' })))}`), null],
  ['garbage', 'not.a.token', null],
];
let pass = 0;
for (const [name, t, want] of cases) { const got = await verifyAccessToken(t, team, aud, keys); const ok = got === want; pass += ok; console.log(ok ? 'PASS' : 'FAIL', name, got); }
console.log(`${pass}/${cases.length}`);
process.exit(pass === cases.length ? 0 : 1);
