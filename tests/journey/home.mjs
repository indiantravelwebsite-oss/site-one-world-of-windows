// The homepage below the wall. Env: BROWSER BASE [CHROME]. Prints JSON; every case has "pass".
import { launch } from './fixture.mjs';
const E = process.env; const B = E.BASE;
const browser = await launch(E);
const out = {};
async function fresh(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  if (opts.javaScriptEnabled !== false) await page.addInitScript(() => { if (!sessionStorage.getItem('h')) { sessionStorage.setItem('h', '1'); localStorage.clear(); } });
  return { ctx, page, errors };
}
const to = (page, sel) => page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'start' }), sel);

// a) kinds are tabs: arrow keys move and select, the panel follows, the other kinds arrive from the partial
{ const { ctx, page, errors } = await fresh();
  await page.goto(B + '/'); await page.waitForTimeout(1500); await to(page, '.kinds'); await page.waitForTimeout(400);
  const role = await page.getAttribute('[data-kind-tabs]', 'role');
  await page.focus('.kind[aria-selected="true"]');
  for (let i = 0; i < 3; i++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(350); }
  const s = await page.evaluate(() => ({ focus: document.activeElement?.dataset.kind, selected: [...document.querySelectorAll('.kind[aria-selected="true"]')].map((t) => t.dataset.kind), panel: document.querySelector('[data-kind-panel]').getAttribute('aria-labelledby'), rows: document.querySelectorAll('[data-kind-panel] .kpick').length, tabindex: [...document.querySelectorAll('.kind')].map((t) => t.tabIndex) }));
  await page.keyboard.press('End'); await page.waitForTimeout(350);
  const last = await page.evaluate(() => document.activeElement?.dataset.kind);
  out.a_kinds_tabs = { pass: role === 'tablist' && s.focus === s.selected[0] && s.selected.length === 1 && s.panel === `kind-tab-${s.focus}` && s.rows === 3 && s.tabindex.filter((t) => t === 0).length === 1, ...s, last, errors };
  await ctx.close(); }

// b) Add from the homepage: count, pressed state, the row appears in the sheet beside; closing follows
{ const { ctx, page, errors } = await fresh();
  await page.goto(B + '/'); await page.waitForTimeout(1500); await to(page, '.kinds'); await page.waitForTimeout(300);
  await page.locator('.kpick .add').first().click(); await page.waitForTimeout(500);
  const r = await page.evaluate(() => ({ count: document.querySelector('[data-trip-count]').textContent, pressed: document.querySelector('.kpick .add').getAttribute('aria-pressed'), rows: document.querySelectorAll('.kinds__sheet .sheet__row').length, closing: document.querySelector('[data-closing-state]').textContent, review: !document.querySelector('[data-closing="trip"]').hidden, explore: !document.querySelector('[data-closing="empty"]').hidden }));
  await page.locator('.kpick .add').first().click(); await page.waitForTimeout(500);
  const after = await page.evaluate(() => ({ count: document.querySelector('[data-trip-count]').textContent, explore: !document.querySelector('[data-closing="empty"]').hidden }));
  out.b_add_from_home = { pass: r.count === '1' && r.pressed === 'true' && r.rows === 1 && r.review && !r.explore && after.count === '0' && after.explore, ...r, after, errors };
  await ctx.close(); }

// c) a draft of answers turns the closing action into "Continue the details"
{ const { ctx, page, errors } = await fresh();
  await page.goto(B + '/'); await page.waitForTimeout(800);
  await page.evaluate(() => { localStorage.setItem('site1.trip.v1', JSON.stringify({ items: [{ id: '3168ce79-adaa-43a0-8146-b6b899fac1fe', slug: 'turkey', name: 'Bosphorus Strait', addedAt: 1 }] })); localStorage.setItem('site1.trip-draft.v1', JSON.stringify({ v: 1, id: 'home-draft-1', answers: { origin: 'Pune' }, at: 'dates', visited: ['selection', 'origin'], updatedAt: 1 })); });
  await page.reload(); await page.waitForTimeout(1200);
  const r = await page.evaluate(() => ({ draft: !document.querySelector('[data-closing="draft"]').hidden, trip: !document.querySelector('[data-closing="trip"]').hidden, text: document.querySelector('[data-closing-state]').textContent }));
  out.c_closing_draft = { pass: r.draft && !r.trip && /details started/.test(r.text), ...r, errors };
  await ctx.close(); }

// d) Back from a destination opened in the lower page returns to the same scroll position
{ const { ctx, page, errors } = await fresh();
  await page.goto(B + '/'); await page.waitForTimeout(1500); await to(page, '.moods__row'); await page.waitForTimeout(700);
  const y = await page.evaluate(() => Math.round(scrollY));
  await page.locator('.mood__link').nth(1).click(); await page.waitForURL('**/destinations/jordan**'); await page.waitForTimeout(1200);
  await page.goBack(); await page.waitForURL(/\/$/); await page.waitForTimeout(1500);
  const back = await page.evaluate(() => Math.round(scrollY));
  out.d_back_restores_lower_page = { pass: Math.abs(back - y) <= 2, before: y, after: back, errors };
  await ctx.close(); }

// e) reduced motion: the window is full width at once, nothing waits to be revealed, the lane line is there
{ const { ctx, page, errors } = await fresh({ reducedMotion: 'reduce' });
  await page.goto(B + '/'); await page.waitForTimeout(1200); await to(page, '.step__stage'); await page.waitForTimeout(400);
  const r = await page.evaluate(() => ({ windowTransform: getComputedStyle(document.querySelector('.step__window')).transform, pending: document.querySelectorAll('[data-reveal]:not(.is-in)').length, lanes: document.querySelector('[data-lanes]').classList.contains('is-drawn') }));
  out.e_reduced_motion = { pass: r.windowTransform === 'none' && r.pending === 0 && r.lanes, ...r, errors };
  await ctx.close(); }

// f) no JavaScript: the kinds are links to Experiences, the first kind's activities are readable, Add is hidden
{ const { ctx, page } = await fresh({ javaScriptEnabled: false });
  await page.goto(B + '/');
  const r = await page.evaluate(() => ({ links: [...document.querySelectorAll('.kind')].map((a) => a.getAttribute('href')).filter((h) => h.startsWith('/experiences?theme=')).length, tabs: document.querySelectorAll('.kind').length, rows: document.querySelectorAll('.kpick').length, role: document.querySelector('[data-kind-tabs]').getAttribute('role') }));
  const addVisible = await page.locator('.kpick .add').first().isVisible();
  out.f_no_js = { pass: r.links === r.tabs && r.rows === 3 && !addVisible && r.role === 'list', ...r, addVisible };
  await ctx.close(); }

// g) no horizontal overflow, and the moods are three windows, at four sizes
{ const sizes = [[1440, 900], [1280, 720], [768, 1024], [390, 844]];
  const res = {};
  for (const [w, h] of sizes) {
    const { ctx, page, errors } = await fresh({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 });
    await page.goto(B + '/'); await page.waitForTimeout(900);
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); } });
    res[w] = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, moods: document.querySelectorAll('.mood').length }));
    res[w].errors = errors.length;
    await ctx.close();
  }
  out.g_no_overflow = { pass: sizes.every(([w]) => res[w].scrollWidth <= w && res[w].moods === 3 && !res[w].errors), ...res };
}

// h) a slow network: choosing a kind before the other kinds have arrived keeps the current rows (dimmed), then swaps
{ const { ctx, page, errors } = await fresh();
  await page.route('**/home-kinds', async (r) => { await new Promise((res) => setTimeout(res, 1500)); await r.continue(); });
  await page.goto(B + '/'); await page.waitForTimeout(300); await to(page, '.kinds'); await page.waitForTimeout(200);
  await page.locator('.kind[data-kind="heights"]').click(); await page.waitForTimeout(400);
  const mid = await page.evaluate(() => ({ rows: document.querySelectorAll('[data-kind-panel] .kpick').length, busy: document.querySelector('[data-kind-panel]').getAttribute('aria-busy'), selected: document.querySelector('.kind[aria-selected="true"]')?.dataset.kind }));
  await page.waitForTimeout(1800);
  const end = await page.evaluate(() => ({ rows: document.querySelectorAll('[data-kind-panel] .kpick').length, labelled: document.querySelector('[data-kind-panel]').getAttribute('aria-labelledby'), first: document.querySelector('[data-kind-panel] .kpick__name')?.textContent.slice(0, 40) }));
  out.h_slow_kinds = { pass: mid.rows === 3 && mid.busy === 'true' && mid.selected === 'heights' && end.rows === 3 && end.labelled === 'kind-tab-heights', mid, end, errors };
  await ctx.close(); }

console.log(JSON.stringify(out, null, 1));
await browser.close();
