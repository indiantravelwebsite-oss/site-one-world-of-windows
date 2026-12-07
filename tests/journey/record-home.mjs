// The homepage below the wall at normal speed, recorded: scroll past the wall, the window opening,
// the moods, choosing kinds and adding, the lanes, the closing. Env: BROWSER BASE OUT W H [CHROME]
import fs from 'node:fs';
import { launch } from './fixture.mjs';
const E = process.env; const W = +E.W || 1440, H = +E.H || 900; const phone = W < 700;
fs.mkdirSync(E.OUT, { recursive: true });
const browser = await launch(E);
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone, recordVideo: { dir: E.OUT, size: { width: W, height: H } } });
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
const pause = (ms) => page.waitForTimeout(ms);
const glide = async (dy, ms = 1200) => { const steps = Math.max(1, Math.round(ms / 24)); for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await pause(24); } };
const glideTo = async (sel, offset = 80, ms = 1400) => { const y = await page.evaluate(([s, o]) => document.querySelector(s).getBoundingClientRect().top - o, [sel, offset]); await glide(y, ms); };
await page.goto(E.BASE + '/'); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForLoadState('networkidle'); await pause(1500);
await page.mouse.move(W / 2, H / 2);
await glideTo('.step', 60, 3200); await pause(700);
await glideTo('.step__below', H * 0.9, 2600); await pause(900);
await glideTo('.step__acts', 120, 1200); await pause(1200);
await glideTo('.moods', 40, 1400); await pause(500);
if (!phone) { for (const i of [0, 1, 2]) { await page.hover(`.mood:nth-child(${i + 1}) .mood__pic`); await pause(1300); } await page.mouse.move(W / 2, 40); await pause(600); }
else { await glide(H * 1.1, 1800); await pause(600); await glide(H * 1.1, 1800); await pause(600); }
await glideTo('.kinds', 40, 1400); await pause(900);
for (const k of ['heights', 'sacred', 'history']) { const t = page.locator(`.kind[data-kind="${k}"]`); await t.scrollIntoViewIfNeeded(); phone ? await t.tap() : await t.click(); await pause(1300); }
const add = page.locator('[data-kind-panel] .kpick .add');
await add.nth(0).scrollIntoViewIfNeeded(); phone ? await add.nth(0).tap() : await add.nth(0).click(); await pause(1100);
phone ? await add.nth(2).tap() : await add.nth(2).click(); await pause(1400);
if (phone) { await glideTo('.kinds__sheet', 80, 1000); await pause(1400); }
await glideTo('.lanes', 40, 1400); await pause(2200);
await glideTo('.closing', 40, 1400); await pause(2200);
const video = page.video(); await ctx.close(); await browser.close();
console.log(JSON.stringify({ video: await video.path(), errors }));
