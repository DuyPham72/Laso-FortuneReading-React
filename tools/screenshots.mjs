// Dev-only: README screenshots from the production build (`npm run build && npm run preview`).
// Usage: node tools/screenshots.mjs  → demo/*.png. Uses a made-up person; the GitHub images are in English (?lang=en).
import { chromium } from '@playwright/test';
const BASE = 'http://localhost:4173';
const b = await chromium.launch();
async function fill(p) {
  await p.goto(BASE + '/?lang=en');
  await p.getByLabel('Full birth name').fill('Nguyễn Văn An');
  await p.getByLabel('Day', { exact: true }).fill('21'); await p.getByLabel('Month', { exact: true }).fill('3'); await p.getByLabel('Year', { exact: true }).fill('1998');
  await p.getByLabel('Birth time', { exact: true }).fill('09:30'); await p.getByText('Female', { exact: true }).click();
  await p.getByRole('combobox', { name: 'Birthplace' }).fill('ha noi'); await p.getByRole('listbox', { name: 'Birthplace suggestions' }).getByRole('option').first().click();
}
const desk = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1.5, colorScheme: 'light' });
await fill(desk); await desk.evaluate(() => { document.activeElement?.blur(); scrollTo(0, 0); }); await desk.waitForTimeout(200);
await desk.screenshot({ path: 'demo/form.png' });
await desk.getByRole('button', { name: /^Draw (the|your) chart$/ }).first().click(); await desk.locator('.drum, svg.chart-svg').first().waitFor(); await desk.waitForTimeout(600);
await desk.screenshot({ path: 'demo/overview.png' });
// Each tab is shot scrolled to where its readings start (the chart column stays pinned on desktop), so the symbols,
// takeaways and the chosen palace, point, zone or pillar show; `pick` chooses something first.
async function toReadings(p, selector) {
  await p.evaluate((sel) => { const el = [...document.querySelectorAll(sel)].find((e) => e.getBoundingClientRect().height); el?.scrollIntoView({ block: 'start' }); scrollBy(0, -110); }, selector);
  await p.waitForTimeout(400);
}
for (const [tab, file, pick, anchor] of [
  ['Purple Star', 'tuvi', null, null],
  ['Natal Chart', 'western', async () => desk.locator('table.data tr', { hasText: 'Moon' }).first().click(), '.section-title'],
  ['Numerology', 'numerology', null, null],
  ['Destiny Matrix', 'matrix', null, null],
  ['BaZi', 'bazi', async () => desk.locator('thead .pl-col', { hasText: 'Month' }).click(), '.pl-card'],
]) {
  await desk.getByRole('tab', { name: new RegExp(tab) }).first().click(); await desk.waitForTimeout(700);
  if (pick) { await pick(); await desk.waitForTimeout(300); }
  if (anchor) await toReadings(desk, anchor); else { await desk.evaluate(() => scrollTo(0, 0)); await desk.waitForTimeout(200); }
  await desk.screenshot({ path: `demo/${file}.png` });
}
const phone = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: 'dark', isMobile: true, hasTouch: true });
await fill(phone); await phone.getByRole('button', { name: /^Draw (the|your) chart$/ }).first().click(); await phone.locator('svg.chart-svg').first().waitFor(); await phone.waitForTimeout(600);
// phone: scrolled into the readings, so the pinned strip of choices shows above the cards
await toReadings(phone, '.panel'); await phone.evaluate(() => scrollBy(0, 40)); await phone.waitForTimeout(400);
await phone.screenshot({ path: 'demo/phone-overview.png' });
await phone.getByRole('tab', { name: /Purple Star/ }).first().click(); await phone.waitForTimeout(700);
await toReadings(phone, '.panel'); await phone.evaluate(() => scrollBy(0, 40)); await phone.waitForTimeout(400);
await phone.screenshot({ path: 'demo/phone-tuvi.png' });
await b.close();
