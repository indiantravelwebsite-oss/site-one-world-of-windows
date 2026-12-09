// Admin password session: right and wrong passwords, short password, expiry, forgery, password change.
// Run: node --experimental-strip-types tests/unit/admin-session.test.mjs
import { passwordMatches, issue, valid, usable, SESSION_HOURS } from '../../src/lib/admin-session.ts';
const pw = 'correct-horse-battery-staple-9';
const now = Date.now();
const c = await issue(pw, now);
const [exp, sig] = c.split('.');
const flip = sig.slice(0, -1) + (sig.at(-1) === 'A' ? 'B' : 'A');
const cases = [
  ['right password', await passwordMatches(pw, pw), true],
  ['wrong password', await passwordMatches(pw + 'x', pw), false],
  ['empty password', await passwordMatches('', pw), false],
  ['short secret keeps admin closed', await passwordMatches('shortpass', 'shortpass'), false],
  ['no secret', await passwordMatches('anything-long-enough!!', undefined), false],
  ['usable(16 chars)', usable('a'.repeat(16)), true],
  ['usable(15 chars)', usable('a'.repeat(15)), false],
  ['fresh cookie', await valid(c, pw, now), true],
  ['cookie just before expiry', await valid(c, pw, now + SESSION_HOURS * 3600_000 - 2000), true],
  ['cookie after expiry', await valid(c, pw, now + SESSION_HOURS * 3600_000 + 1000), false],
  ['password changed', await valid(c, pw + '!', now), false],
  ['signature altered', await valid(`${exp}.${flip}`, pw, now), false],
  ['expiry extended', await valid(`${Number(exp) + 86400}.${sig}`, pw, now), false],
  ['garbage', await valid('nope', pw, now), false],
  ['missing', await valid(undefined, pw, now), false],
];
let pass = 0;
for (const [name, got, want] of cases) { const ok = got === want; pass += ok; console.log(ok ? 'PASS' : 'FAIL', name, got); }
console.log(`${pass}/${cases.length}`);
process.exit(pass === cases.length ? 0 : 1);
