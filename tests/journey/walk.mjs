// Walks the builder end to end with real catalogue IDs. Env: BROWSER BASE OUT W H SEL(one|multi|bad) DATES(exact|flexible|undecided) KIDS FLIGHTS(yes|no|not-sure) SEND(503|201|network|none) SHOTS VIDEO FULL CHROME
import fs from 'node:fs';
import { fixture as fx, launch } from './fixture.mjs';
const E = process.env;
const W = +E.W || 1440, H = +E.H || 900;
fs.mkdirSync(E.OUT, { recursive: true });
const browser = await launch(E);
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: W < 700, isMobile: W < 700, reducedMotion: E.RM ? 'reduce' : 'no-preference', recordVideo: E.VIDEO ? { dir: E.OUT, size: { width: W, height: H } } : undefined });
const page = await ctx.newPage();
const log = { errors: [], steps: [], posts: [] };
page.on('pageerror', (e) => log.errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') log.errors.push('console: ' + m.text().slice(0, 160)); });
page.on('request', (r) => { if (r.url().includes('/api/enquiry')) log.posts.push(JSON.parse(r.postData() ?? '{}')); });
const sel = E.SEL === 'one' ? fx.selection.slice(0, 1) : E.SEL === 'bad' ? [...fx.selection.slice(0, 2), { id: fx.inactive, slug: 'norway', name: 'Viking Ship Museum', dest: 'Norway' }] : fx.selection;
await page.addInitScript((items) => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1'); localStorage.clear(); localStorage.setItem('site1.trip.v1', JSON.stringify({ items: items.map((x, i) => ({ addedAt: 1000 + i, ...x })) })); }, sel);
if (E.SEND === '201') await page.route('**/api/enquiry', (r) => r.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true, reference: 'TEST-0001' }) }));
if (E.SEND === 'network') await page.route('**/api/enquiry', (r) => r.abort('failed'));
// The real endpoint, slowed by 1.2 s so a second press arrives while the first is still pending.
if (E.SEND === '503') await page.route('**/api/enquiry', async (r) => { await new Promise((res) => setTimeout(res, 1200)); await r.continue(); });
let n = 0;
const at = () => page.evaluate(() => location.hash.slice(1));
const shot = async (label) => { if (!E.SHOTS) return; await page.waitForTimeout(380); await page.screenshot({ path: `${E.OUT}/${String(++n).padStart(2, '0')}-${W}-${label}.jpg`, type: 'jpeg', quality: 72, fullPage: !!E.FULL }); };
const cont = async () => { await page.locator('form[data-screen] button[type=submit]').first().click(); await page.waitForTimeout(420); };
const pick = async (name, value) => page.locator(`input[name="${name}"][value="${value}"]`).check({ force: true });
const today = new Date(); const iso = (d) => d.toISOString().slice(0, 10);
const start = new Date(today.getTime() + 60 * 864e5), end = new Date(today.getTime() + 70 * 864e5);

await page.goto(E.BASE + '/my-trip/details');
await page.waitForLoadState('networkidle'); await page.waitForTimeout(600);
for (let guard = 0; guard < 20; guard++) {
  const id = await at();
  log.steps.push(id);
  if (id === 'selection') { await shot('selection'); if (E.SEL === 'bad') { await cont(); await shot('selection-blocked'); await page.locator('[data-drop]').first().click(); await page.waitForTimeout(300); await shot('selection-removed'); } await cont(); continue; }
  if (id === 'route') { await shot('route'); await page.locator('[data-route-move="1"]').first().click(); await page.waitForTimeout(400); await pick('route.mode', 'ordered'); await shot('route-moved'); await cont(); continue; }
  if (id === 'origin') { await cont(); await shot('origin-error'); await page.fill('input[name=origin]', 'Pune'); await shot('origin'); await cont(); continue; }
  if (id === 'dates') {
    const mode = E.DATES || 'exact';
    await cont(); await shot('dates-error');
    await pick('dates.mode', mode);
    if (mode === 'exact') { await page.fill('input[name="dates.start"]', iso(end)); await page.fill('input[name="dates.end"]', iso(start)); await cont(); await shot('dates-order-error'); await page.fill('input[name="dates.start"]', iso(start)); await page.fill('input[name="dates.end"]', iso(end)); }
    if (mode === 'flexible') await page.fill('input[name="dates.roughly"]', 'Late October, about ten days');
    await shot(`dates-${mode}`); await cont(); continue;
  }
  if (id === 'travellers') { await page.locator('[data-step="1"][data-for="travellers.adults"]').click(); for (let i = 0; i < +(E.KIDS ?? 2); i++) await page.locator('[data-step="1"][data-for="travellers.children"]').click(); if (+(E.KIDS ?? 2) > 0) await page.fill('input[name="travellers.ages"]', '6 and 9'); await shot('travellers'); await cont(); continue; }
  if (id === 'passport') { await page.fill('input[name="passport.country"]', 'India'); await pick('passport.livesThere', 'no'); await page.fill('input[name="passport.residence"]', 'United Arab Emirates'); await shot('passport'); await cont(); continue; }
  if (id === 'visa') { const names = await page.$$eval('fieldset[data-field^="visa."]', (f) => f.map((x) => x.dataset.field)); for (const [i, nm] of names.entries()) await pick(nm, ['need', 'not-sure', 'have', 'not-needed'][i % 4]); await shot('visa'); await cont(); continue; }
  if (id === 'flights') { const f = E.FLIGHTS || 'yes'; await pick('flights.want', f); if (f !== 'no') { await pick('flights.airline', 'other'); await page.fill('input[name="flights.airlineOther"]', 'Vietnam Airlines'); await pick('flights.cabin', 'none'); } await shot(`flights-${f}`); await cont(); continue; }
  if (id === 'stay') { await pick('stay.level', 'none'); await shot('stay'); await cont(); continue; }
  if (id === 'contact') { await page.fill('input[name="contact.name"]', 'Test Visitor'); await page.fill('input[name="contact.phone"]', '98 7654 3210'); await page.fill('input[name="contact.email"]', 'not-an-email'); await cont(); await shot('contact-error'); await page.fill('input[name="contact.email"]', 'visitor@example.test'); await shot('contact'); await cont(); continue; }
  if (id === 'review') break;
  log.errors.push('unexpected screen ' + id); break;
}
await shot('review');
// Edit an earlier answer from the review and come back.
await page.locator('[data-edit="origin"]').click(); await page.waitForTimeout(420);
log.editAt = await at();
await page.fill('input[name=origin]', 'Mumbai'); await cont();
log.afterEdit = await at();
log.originLine = await page.locator('.rv__row', { hasText: 'Travelling from' }).innerText();
if (E.SEND && E.SEND !== 'none') {
  const btn = page.locator('[data-send]');
  await btn.click();
  // a second press while pending must not send twice
  await page.waitForTimeout(150);
  log.pendingLabel = await btn.innerText();
  log.pendingDisabled = await btn.isDisabled();
  await btn.click({ force: true, timeout: 500 }).catch(() => {});
  await page.keyboard.press('Enter').catch(() => {});
  await page.waitForTimeout(2200);
  log.status = await page.locator('[data-send-status], .q--done').first().innerText().catch(() => '');
  log.stored = await page.evaluate(() => ({ trip: JSON.parse(localStorage.getItem('site1.trip.v1') ?? 'null')?.items?.length ?? 0, draft: !!localStorage.getItem('site1.trip-draft.v1') }));
  await shot(`sent-${E.SEND}`);
}
// Refresh keeps the screen and answers.
await page.reload(); await page.waitForLoadState('networkidle'); await page.waitForTimeout(600);
log.afterReload = await at();
log.postCount = log.posts.length;
log.lastPost = log.posts.at(-1);
console.log(JSON.stringify(log, null, 1));
await ctx.close(); await browser.close();
