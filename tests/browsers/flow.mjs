// Window transition check in a real engine: forward to a destination and Back, logging every frame.
// Run against a served build: BROWSER=webkit|firefox|chromium BASE=http://127.0.0.1:4321 MODE=native|fallback CASE=wall|carousel|phone [OUT=video dir] node tests/browsers/flow.mjs
// MODE=fallback removes document.startViewTransition before any script runs, so the router takes its fallback path.
import { webkit, firefox, chromium } from 'playwright';
const E = process.env;
const engine = { webkit, firefox, chromium }[E.BROWSER];
const phone = E.CASE === 'phone';
const vp = phone ? { width: 390, height: 844 } : { width: 1440, height: 900 };
const slug = E.CASE === 'carousel' ? 'bali' : phone ? 'greece' : 'turkey';
const browser = await engine.launch(E.BROWSER === 'chromium' && E.CHROME ? { executablePath: E.CHROME } : {});
const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: phone, recordVideo: E.OUT ? { dir: E.OUT, size: vp } : undefined });
const page = await ctx.newPage();
const videoT0 = Date.now();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text().slice(0, 200)); });
if (E.MODE === 'fallback') await page.addInitScript(() => { delete Document.prototype.startViewTransition; delete document.startViewTransition; });
await page.goto(E.BASE + '/', { waitUntil: 'load' });
await page.waitForTimeout(2500);
const env = await page.evaluate(() => ({ ua: navigator.userAgent, vt: typeof document.startViewTransition === 'function', gecko: CSS.supports('-moz-appearance', 'none'), fallback: document.querySelector('meta[name="astro-view-transitions-fallback"]')?.content ?? null }));
if (E.CASE === 'carousel') {
  for (let y = 0; y < 1380; y += 60) { await page.mouse.wheel(0, 60); await page.waitForTimeout(16); }
  await page.waitForTimeout(2200);
  const vpBox = await page.locator('[data-wall-viewport]').boundingBox();
  const y = vpBox.y + vpBox.height / 2, x0 = vpBox.x + vpBox.width * 0.75;
  await page.mouse.move(x0, y); await page.mouse.down();
  for (let i = 1; i <= 26; i++) { await page.mouse.move(x0 - i * 20, y); await page.waitForTimeout(16); }
  await page.mouse.up(); await page.waitForTimeout(2500);
}
const before = await page.evaluate(() => ({ y: Math.round(scrollY), track: getComputedStyle(document.querySelector('[data-wall-track]')).transform }));
if (+E.CPU) { const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +E.CPU }); }
// Frame logger: survives the client-side route swap (same document).
await page.evaluate(() => {
  const L = (window.__log = []); const t0 = performance.now(); window.__t0 = t0;
  const tick = (t) => {
    const o = document.querySelector('.window-flight');
    const r = o?.getBoundingClientRect();
    const main = document.querySelector('main');
    L.push([Math.round(t - t0), location.pathname, r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null, o ? +getComputedStyle(o).opacity : null, main ? +(+getComputedStyle(main).opacity).toFixed(2) : null, document.documentElement.dataset.windowFlight || '']);
    if (t - t0 < 7000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});
const card = await page.locator(`[data-wall-item][data-slug="${slug}"] .wall__pic`).boundingBox();
const tClick = await page.evaluate(() => Math.round(performance.now() - window.__t0));
const videoClick = (Date.now() - videoT0) / 1000;
if (phone) await page.touchscreen.tap(card.x + card.width / 2, card.y + card.height / 2);
else await page.mouse.click(card.x + card.width / 2, card.y + card.height / 2);
await page.waitForTimeout(2200);
const fwdEnd = await page.evaluate(() => {
  const hero = document.querySelector('[data-hero-pic] img');
  return { path: location.pathname, overlay: !!document.querySelector('.window-flight'), attr: document.documentElement.dataset.windowFlight ?? null, heroOpacity: hero ? +getComputedStyle(hero).opacity : null, heroVis: hero ? getComputedStyle(hero).visibility : null, mainOpacity: +getComputedStyle(document.querySelector('main')).opacity, h1: document.querySelector('h1')?.textContent?.trim(), h1Opacity: +getComputedStyle(document.querySelector('h1')).opacity };
});
const tBack = await page.evaluate(() => Math.round(performance.now() - window.__t0));
await page.evaluate(() => history.back());
await page.waitForTimeout(2500);
const backEnd = await page.evaluate((slug) => {
  const item = document.querySelector(`[data-wall-item][data-slug="${slug}"]`);
  const words = [...document.querySelectorAll('.wall__copy > *, .wall__head > *')].map((e) => +getComputedStyle(e).opacity);
  return { path: location.pathname, overlay: !!document.querySelector('.window-flight'), attr: document.documentElement.dataset.windowFlight ?? null, away: item?.classList.contains('is-away'), mainOpacity: +getComputedStyle(document.querySelector('main')).opacity, y: Math.round(scrollY), track: getComputedStyle(document.querySelector('[data-wall-track]')).transform, live: document.querySelector('[data-wall]').classList.contains('is-live'), wordsMin: Math.min(...words) };
}, slug);
const log = await page.evaluate(() => window.__log);
await ctx.close(); await browser.close();
// Derive timings from the frame log.
const fr = (from, to) => log.filter((l) => l[0] >= from && l[0] < to);
const fwd = fr(tClick, tBack), back = fr(tBack, 1e9);
const moved = (rows) => { for (let i = 1; i < rows.length; i++) if (rows[i][2] && rows[i - 1][2] && rows[i][2].join() !== rows[i - 1][2].join()) return rows[i][0]; return null; };
const gap = (rows) => rows.reduce((m, r, i) => (i ? Math.max(m, r[0] - rows[i - 1][0]) : m), 0);
const firstOverlay = (rows) => rows.find((r) => r[2])?.[0] ?? null;
const lastOverlay = (rows) => [...rows].reverse().find((r) => r[2])?.[0] ?? null;
const swapAt = (rows, p) => rows.find((r) => r[1] === p)?.[0] ?? null;
const out = {
  browser: E.BROWSER, mode: E.MODE, case: E.CASE, cpu: +E.CPU || 1, video_click_s: videoClick, env, errors,
  forward: { overlay_from_ms: firstOverlay(fwd) - tClick, motion_from_ms: moved(fwd) - tClick, swap_ms: swapAt(fwd, `/destinations/${slug}`) - tClick, overlay_until_ms: lastOverlay(fwd) - tClick, worst_frame_gap_ms: gap(fwd), end: fwdEnd },
  back: { motion_from_ms: moved(back) == null ? null : moved(back) - tBack, swap_ms: swapAt(back, '/') - tBack, overlay_until_ms: lastOverlay(back) == null ? null : lastOverlay(back) - tBack, worst_frame_gap_ms: gap(back), end: backEnd, restored: { y: before.y === backEnd.y, track: before.track === backEnd.track, before } },
};
console.log(JSON.stringify(out));
