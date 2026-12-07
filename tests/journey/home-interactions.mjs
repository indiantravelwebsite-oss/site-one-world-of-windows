// Event Timing for the homepage's controls: a kind by click and by arrow key, and Add. Chromium only.
// Env: BASE W H CPU [CHROME]
import { chromium } from 'playwright';
const E = process.env; const W = +E.W || 1440, H = +E.H || 900;
const browser = await chromium.launch(E.CHROME ? { executablePath: E.CHROME } : {});
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: W < 700, isMobile: W < 700 });
const page = await ctx.newPage();
await page.addInitScript(() => {
  window.__ev = []; window.__lt = [];
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) __ev.push(Math.round(e.duration)); }).observe({ type: 'event', durationThreshold: 16, buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) __lt.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
});
const cdp = await ctx.newCDPSession(page);
await page.goto(E.BASE + '/'); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForTimeout(2500);
if (+E.CPU) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +E.CPU });
await page.evaluate(() => document.querySelector('.kinds').scrollIntoView()); await page.waitForTimeout(1200);
const res = {};
const take = async (label, fn) => {
  await page.evaluate(() => { __ev = []; __lt = []; });
  const t = await page.evaluate(() => performance.now());
  await fn();
  const ready = await page.evaluate(() => performance.now());
  await page.waitForTimeout(700);
  const { ev, lt } = await page.evaluate(() => ({ ev: __ev, lt: __lt }));
  res[label] = { worst_interaction_ms: ev.length ? Math.max(...ev) : '<16', longtasks: lt, done_after_ms: Math.round(ready - t) };
};
await take('kind_click', async () => { await page.click('.kind[data-kind="heights"]'); await page.waitForFunction(() => document.querySelector('[data-kind-panel]').getAttribute('aria-labelledby') === 'kind-tab-heights' && document.querySelectorAll('[data-kind-panel] .kpick').length === 3 && !document.querySelector('[data-kind-panel]').getAnimations().length); });
await page.focus('.kind[aria-selected="true"]');
await take('kind_arrow', async () => { await page.keyboard.press('ArrowDown'); await page.waitForFunction(() => document.querySelector('[data-kind-panel]').getAttribute('aria-labelledby') === 'kind-tab-sacred' && !document.querySelector('[data-kind-panel]').getAnimations().length); });
await take('add', async () => { await page.locator('[data-kind-panel] .add').first().click(); await page.waitForFunction(() => document.querySelector('[data-trip-count]').textContent === '1'); });
console.log(JSON.stringify({ W, cpu: +E.CPU || 1, ...res }));
await browser.close();
