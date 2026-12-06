// Interaction timing (Event Timing API + long tasks) for Add, My Trip open, builder navigation and Back.
// Chromium only (CPU throttling through CDP). Env: BASE W H CPU [CHROME]
import { chromium } from 'playwright';
const E = process.env; const W = +E.W || 1440, H = +E.H || 900;
const browser = await chromium.launch(E.CHROME ? { executablePath: E.CHROME } : {});
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: W < 700, isMobile: W < 700 });
const page = await ctx.newPage();
await page.addInitScript(() => {
  window.__ev = []; window.__lt = [];
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) __ev.push({ n: e.name, d: Math.round(e.duration), delay: Math.round(e.processingStart - e.startTime), proc: Math.round(e.processingEnd - e.processingStart), t: Math.round(e.startTime) }); }).observe({ type: 'event', durationThreshold: 16, buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) __lt.push({ d: Math.round(e.duration), t: Math.round(e.startTime) }); }).observe({ type: 'longtask', buffered: true });
});
const cdp = await ctx.newCDPSession(page);
if (+E.CPU) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +E.CPU });
const res = {};
const take = async (label, fn) => {
  await page.evaluate(() => { __ev = []; __lt = []; });
  const t0 = await page.evaluate(() => performance.now());
  const extra = await fn();
  await page.waitForTimeout(700);
  const { ev, lt } = await page.evaluate(() => ({ ev: __ev, lt: __lt }));
  const worst = ev.reduce((m, e) => (e.d > (m?.d ?? -1) ? e : m), null);
  res[label] = { worst_interaction_ms: worst?.d ?? '<16', input_delay: worst?.delay, processing: worst?.proc, longtasks: lt.map((x) => x.d), ...extra };
};
await page.goto(E.BASE + '/destinations/turkey'); await page.waitForLoadState('networkidle'); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(1200);
await page.locator('#activities').scrollIntoViewIfNeeded(); await page.waitForTimeout(500);
for (let i = 0; i < 3; i++) {
  await take(`add_${i + 1}`, async () => {
    const btn = page.locator('[data-add-activity]').nth(i * 2);
    await btn.scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
    const r = await btn.evaluate((b) => new Promise((resolve) => { const t = performance.now(); b.click(); requestAnimationFrame(() => requestAnimationFrame(() => resolve({ count_painted_after_ms: Math.round(performance.now() - t), count: document.querySelector('[data-trip-count]').textContent }))); }));
    return r;
  });
}
await take('open_my_trip', async () => {
  const t = await page.evaluate(() => performance.now());
  await page.evaluate(() => { window.__mt = new Promise((r) => { const o = new MutationObserver(() => { if (document.querySelector('.tg')) { o.disconnect(); r(performance.now()); } }); o.observe(document.documentElement, { childList: true, subtree: true }); }); });
  await page.locator('a.trip-link').click();
  const shown = await page.evaluate(() => window.__mt);
  return { groups_visible_after_ms: Math.round(shown - t) };
});
await take('open_builder', async () => {
  const t = await page.evaluate(() => performance.now());
  await page.click('[data-builder-link]');
  await page.waitForSelector('form[data-screen]');
  return { question_visible_after_ms: Math.round((await page.evaluate(() => performance.now())) - t) };
});
await page.waitForTimeout(600);
const step = async (label, act) => take(label, async () => {
  const before = await page.evaluate(() => location.hash);
  const t = await page.evaluate(() => performance.now());
  await act();
  const after = await page.waitForFunction((b) => location.hash !== b && document.activeElement?.id === 'q-title' && performance.now(), before).then((h) => h.jsonValue());
  return { question_ready_after_ms: Math.round(after - t), to: await page.evaluate(() => location.hash) };
});
await step('continue_selection', () => page.click('button.q__next'));
await page.fill('input[name=origin]', 'Delhi');
await step('continue_origin', () => page.click('button.q__next'));
await page.locator('input[name="dates.mode"][value="undecided"]').check({ force: true });
await take('choose_option', async () => ({}));
await step('continue_dates', () => page.click('button.q__next'));
await step('back', () => page.click('[data-back]'));
await take('browser_back_to_my_trip', async () => {
  const t = await page.evaluate(() => performance.now());
  await page.goBack(); await page.waitForURL(/\/my-trip$/); await page.waitForSelector('.tg');
  return { my_trip_after_ms: Math.round((await page.evaluate(() => performance.now())) - t) };
});
console.log(JSON.stringify({ W, cpu: +E.CPU || 1, ...res }));
await browser.close();
