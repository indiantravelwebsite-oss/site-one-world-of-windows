// A complete journey at normal speed, recorded as video: window on the wall → destination → add
// activities → Back to the wall → a second destination → My Trip (reorder) → every question → review →
// Send (the real endpoint answers 503 "intake unavailable"). Paced like a person reading, not a robot.
// Env: BROWSER BASE OUT W H [CHROME]
import fs from 'node:fs';
import { launch } from './fixture.mjs';
const E = process.env; const W = +E.W || 1440, H = +E.H || 900; const phone = W < 700;
fs.mkdirSync(E.OUT, { recursive: true });
const browser = await launch(E);
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: phone, isMobile: phone, recordVideo: { dir: E.OUT, size: { width: W, height: H } } });
const page = await ctx.newPage();
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
const marks = []; const t0 = Date.now(); const mark = (m) => marks.push([((Date.now() - t0) / 1000).toFixed(1), m]);
const pause = (ms) => page.waitForTimeout(ms);
const press = async (loc) => { await loc.scrollIntoViewIfNeeded(); await pause(350); if (phone) await loc.tap(); else await loc.click(); };
const type = async (sel, text) => { const l = page.locator(sel); await l.scrollIntoViewIfNeeded(); if (phone) await l.tap(); else await l.click(); await l.pressSequentially(text, { delay: 55 }); };
const pick = async (name, value) => { const l = page.locator(`label.opt:has(input[name="${name}"][value="${value}"])`); await press(l); await pause(450); };
const next = async () => { await press(page.locator('form[data-screen] button[type=submit]')); await pause(1100); };
const scrollBy = async (dy, steps = 12) => { for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await pause(28); } };

await page.goto(E.BASE + '/'); await page.evaluate(() => localStorage.clear()); await page.reload(); await page.waitForLoadState('networkidle'); await pause(1800);
mark('wall');
await press(page.locator('a[data-window-link="turkey"]')); mark('open Türkiye window'); await pause(2400);
await page.locator('#activities').evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' })); await pause(1600);
mark('add two activities');
const add = (n) => page.locator('[data-add-activity]').nth(n);
await press(add(0)); await pause(1100); await scrollBy(phone ? 520 : 360); await press(add(phone ? 2 : 3)); await pause(1400);
mark('Back to the wall'); await page.goBack(); await pause(2600);
mark('open Japan window'); await press(page.locator('a[data-window-link="japan"]')); await pause(2400);
await page.locator('#activities').evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' })); await pause(1400);
await press(add(1)); await pause(1300);
mark('My Trip'); await press(page.locator('a.trip-link')); await page.waitForSelector('.tg'); await pause(1800);
await press(page.locator('.tg__move[data-move="1"]').first()); await pause(1300);
mark('builder'); await press(page.locator('[data-builder-link]').first()); await page.waitForSelector('form[data-screen]'); await pause(1500);
await next();
await pick('route.mode', 'ordered'); await next();
await type('input[name=origin]', 'Mumbai'); await pause(500); await next();
await pick('dates.mode', 'flexible'); await type('input[name="dates.roughly"]', 'Late March, about two weeks'); await pause(400); await next();
await press(page.locator('[data-step="1"][data-for="travellers.adults"]')); await pause(500); await next();
await type('input[name="passport.country"]', 'India'); await pause(400); await pick('passport.livesThere', 'yes'); await next();
for (const f of await page.$$eval('fieldset[data-field^="visa."]', (els) => els.map((e) => e.dataset.field))) await pick(f, f.endsWith('japan') ? 'need' : 'not-sure');
await next();
await pick('flights.want', 'yes'); await pick('flights.airline', 'none'); await pick('flights.cabin', 'economy'); await next();
await pick('stay.level', '4'); await next();
await type('input[name="contact.name"]', 'Asha Test'); await type('input[name="contact.phone"]', '98765 43210'); await type('input[name="contact.email"]', 'asha@example.test'); await pause(500); await next();
mark('review'); await pause(1500);
await page.locator('[data-send-area]').evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 120, behavior: 'smooth' })); await pause(1600);
mark('send'); await press(page.locator('[data-send]')); await pause(3200);
const video = page.video(); await ctx.close(); await browser.close();
const path = await video.path();
fs.writeFileSync(`${E.OUT}/marks.json`, JSON.stringify({ video: path, marks, errors }, null, 1));
console.log(JSON.stringify({ video: path, marks, errors }));
