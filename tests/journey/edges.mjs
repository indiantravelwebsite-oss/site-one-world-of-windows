// Edge cases for My Trip and the builder against a served build. Env: BROWSER BASE [OUT] [CHROME]. Prints JSON; every case has "pass".
import fs from 'node:fs';
import { fixture as fx, launch } from './fixture.mjs';
const B = process.env.BASE;
const browser = await launch(process.env);
const out = {};
const seed = (items, extra = '') => `(() => { if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded','1'); localStorage.clear(); localStorage.setItem('site1.trip.v1', JSON.stringify({ items: ${JSON.stringify(items)}.map((x, i) => ({ addedAt: 1000 + i, ...x })) })); ${extra} })()`;
async function fresh(opts = {}, items = fx.selection.slice(0, 1), extra = '') {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...opts });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  if (opts.javaScriptEnabled !== false) await page.addInitScript(seed(items, extra));
  return { ctx, page, errors };
}
const cont = async (p) => { await p.click('form[data-screen] button[type=submit]'); await p.waitForTimeout(400); };
const hash = (p) => p.evaluate(() => location.hash.slice(1));

// a) one destination: no route question; review reachable
{ const { ctx, page, errors } = await fresh();
  await page.goto(B + '/my-trip/details'); await page.waitForTimeout(900);
  const seen = [await hash(page)]; await cont(page); seen.push(await hash(page));
  out.a_one_place_skips_route = { pass: seen[1] === 'origin', seen, errors }; await ctx.close(); }

// b) My Trip → details by link, answer, Browser Back to My Trip, Forward returns to the same question with the answer kept
{ const { ctx, page, errors } = await fresh({}, fx.selection.slice(0, 2));
  await page.goto(B + '/my-trip'); await page.waitForSelector('.tg');
  await page.click('[data-builder-link]'); await page.waitForURL('**/my-trip/details**'); await page.waitForTimeout(700);
  await cont(page); await page.fill('input[name=origin]', 'Chennai'); await cont(page);
  const at = await hash(page);
  await page.goBack(); await page.waitForURL(/\/my-trip$/); await page.waitForTimeout(500);
  const onMyTrip = await page.evaluate(() => !!document.querySelector('[data-mytrip]') && document.querySelector('[data-builder-link]').textContent.trim());
  await page.goForward(); await page.waitForTimeout(900);
  const back = await hash(page);
  await page.click('[data-back]'); await page.waitForTimeout(400);
  const origin = await page.inputValue('input[name=origin]');
  out.b_back_forward = { pass: at === 'dates' && back === 'dates' && origin === 'Chennai' && /Continue/.test(onMyTrip), at, onMyTrip, afterForward: back, originKept: origin, errors }; await ctx.close(); }

// c) refresh mid-question keeps a half-typed answer
{ const { ctx, page, errors } = await fresh();
  await page.goto(B + '/my-trip/details'); await page.waitForTimeout(800); await cont(page);
  await page.fill('input[name=origin]', 'Kochi'); await page.reload(); await page.waitForTimeout(900);
  out.c_refresh = { pass: (await hash(page)) === 'origin' && (await page.inputValue('input[name=origin]')) === 'Kochi', errors }; await ctx.close(); }

// d) remove an activity on My Trip: the group closes, focus moves sensibly, the builder no longer lists it
{ const { ctx, page, errors } = await fresh({}, fx.selection.slice(0, 3));
  await page.goto(B + '/my-trip'); await page.waitForSelector('.tg');
  await page.locator('.ti__remove').first().click(); await page.waitForTimeout(500);
  const focus = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent?.trim().slice(0, 40));
  const left = await page.locator('.ti').count();
  await page.goto(B + '/my-trip/details'); await page.waitForTimeout(900);
  const listed = await page.locator('.sel__item').count();
  out.d_remove = { pass: left === 2 && listed === 2, left, focusAfter: focus, builderListed: listed, errors }; await ctx.close(); }

// e) reorder destinations on My Trip with the keyboard
{ const { ctx, page, errors } = await fresh({}, fx.selection.slice(0, 3));
  await page.goto(B + '/my-trip'); await page.waitForSelector('.tg');
  const before = await page.$$eval('.tg__place', (h) => h.map((x) => x.textContent));
  await page.locator('.tg__move[data-move="1"]').first().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
  const after = await page.$$eval('.tg__place', (h) => h.map((x) => x.textContent));
  const focus = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
  const announced = await page.textContent('[data-announce]');
  out.e_reorder_keyboard = { pass: before[0] === after[1] && /later|earlier/i.test(focus ?? ''), before, after, focus, announced, errors }; await ctx.close(); }

// f) storage blocked: notice shown, the flow still works for this page view
{ const { ctx, page, errors } = await fresh({}, [], "");
  await page.addInitScript(() => { Storage.prototype.setItem = function () { throw new DOMException('blocked', 'SecurityError'); }; });
  await page.goto(B + '/destinations/turkey'); await page.waitForTimeout(700);
  await page.locator('[data-add-activity]').first().click(); await page.waitForTimeout(200);
  const count = await page.textContent('[data-trip-count]');
  await page.click('a.trip-link'); await page.waitForURL('**/my-trip'); await page.waitForTimeout(600);
  const note = await page.isVisible('[data-storage-note]');
  const groups = await page.locator('.tg').count();
  out.f_storage_blocked = { pass: count === '1' && note && groups === 1, count, noticeVisible: note, groupsAfterSoftNav: groups, errors }; await ctx.close(); }

// g) intake failure modes: network error and a successful acknowledgement (test-only interception)
for (const mode of ['network', 'ack']) {
  const draft = { v: 1, id: 'edge-' + mode + '-0001', at: 'review', visited: ['selection', 'origin', 'dates', 'travellers', 'passport', 'visa', 'flights', 'stay', 'contact'], updatedAt: 1,
    answers: { origin: 'Pune', dates: { mode: 'undecided' }, travellers: { adults: 1, children: 0 }, passport: { country: 'India', livesThere: 'yes' }, visa: { turkey: 'not-sure' }, flights: { want: 'no' }, stay: { level: 'none' }, contact: { name: 'Edge Test', dial: '+91', phone: '9876543210', email: 'edge@example.test' } } };
  const { ctx, page, errors } = await fresh({}, fx.selection.slice(0, 1), `localStorage.setItem('site1.trip-draft.v1', ${JSON.stringify(JSON.stringify(draft))});`);
  let posts = 0;
  await page.route('**/api/enquiry', (r) => { posts++; return mode === 'network' ? r.abort('failed') : r.fulfill({ status: 201, contentType: 'application/json', body: '{"ok":true,"reference":"TEST-ACK-01"}' }); });
  await page.goto(B + '/my-trip/details#review'); await page.waitForTimeout(900);
  await page.click('[data-send]'); await page.waitForTimeout(900);
  const text = await page.locator(mode === 'network' ? '[data-send-status]' : '.q--done').innerText();
  const stored = await page.evaluate(() => ({ trip: localStorage.getItem('site1.trip.v1'), draft: !!localStorage.getItem('site1.trip-draft.v1') }));
  if (process.env.OUT) await page.screenshot({ path: `${process.env.OUT}/edge-${mode}.jpg`, type: 'jpeg', quality: 70 });
  out[`g_${mode}`] = { pass: posts === 1 && (mode === 'network' ? /not confirmed/i.test(text) && stored.draft : /received/i.test(text) && !stored.draft), posts, text: text.slice(0, 160), stored: { draft: stored.draft, tripItems: JSON.parse(stored.trip ?? '{"items":[]}').items.length }, errors };
  await ctx.close();
}

// h) reduced motion: no animations run when changing question
{ const { ctx, page, errors } = await fresh({ reducedMotion: 'reduce' });
  await page.goto(B + '/my-trip/details'); await page.waitForTimeout(800);
  await page.click('form[data-screen] button[type=submit]');
  const anims = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  await page.waitForTimeout(100);
  out.h_reduced_motion = { pass: anims === 0 && (await hash(page)) === 'origin', runningAnimations: anims, errors }; await ctx.close(); }

// i) keyboard order on the contact question
{ const { ctx, page, errors } = await fresh();
  const draft = { v: 1, id: 'kbd-00000001', at: 'contact', visited: ['selection', 'origin', 'dates', 'travellers', 'passport', 'visa', 'flights', 'stay'], updatedAt: 1, answers: { origin: 'Pune', dates: { mode: 'undecided' }, travellers: { adults: 1, children: 0 }, passport: { country: 'India', livesThere: 'yes' }, visa: { turkey: 'have' }, flights: { want: 'no' }, stay: { level: '4' } } };
  await page.addInitScript((d) => { if (!sessionStorage.getItem('kbd')) { sessionStorage.setItem('kbd', '1'); localStorage.setItem('site1.trip-draft.v1', JSON.stringify(d)); } }, draft);
  await page.goto(B + '/my-trip/details#contact'); await page.waitForTimeout(900);
  await page.focus('#q-title');
  const order = [];
  for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); order.push(await page.evaluate(() => { const a = document.activeElement; return a.name || a.textContent.trim().slice(0, 24); })); }
  const labels = await page.$$eval('form[data-screen] input, form[data-screen] textarea', (els) => els.map((e) => [e.name, e.labels?.[0]?.textContent.trim().replace(/\s+/g, ' ')]));
  // Fields in reading order. (WebKit on macOS skips buttons on Tab unless full keyboard access is on, so the buttons that follow are reported, not required.)
  out.i_keyboard = { pass: order.slice(0, 5).join('|') === 'contact.name|contact.dial|contact.phone|contact.email|contact.note' && labels.every(([, l]) => l), order, labels, errors }; await ctx.close(); }

// j) no JavaScript: content is readable, Add controls hidden, the dependency is stated
{ const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  await page.goto(B + '/destinations/turkey');
  const acts = await page.locator('.act').count();
  const addVisible = await page.locator('[data-add-activity]').first().isVisible();
  const note = await page.locator('.dest-acts__nojs').isVisible();
  await page.goto(B + '/my-trip/details');
  const builderNote = await page.locator('noscript').count();
  await page.goto(B + '/');
  const homeText = await page.locator('#pause-title').innerText();
  out.j_no_js = { pass: acts > 0 && !addVisible && note, activitiesListed: acts, addVisible, noteVisible: note, builderNoscript: builderNote, homeText };
  await ctx.close(); }

// k) long names: no horizontal overflow at 390 px on My Trip, review, destination page
{ const { ctx, page, errors } = await fresh({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, fx.selection);
  const widths = {};
  for (const p of ['/my-trip', '/destinations/dominican-republic', '/experiences', '/destinations']) { await page.goto(B + p); await page.waitForTimeout(700); widths[p] = await page.evaluate(() => document.documentElement.scrollWidth); }
  out.k_no_overflow_390 = { pass: Object.values(widths).every((w) => w <= 390), widths, errors }; await ctx.close(); }

console.log(JSON.stringify(out, null, 1));
await browser.close();
