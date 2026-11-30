// Dev-only: README screenshots from the production build (`npm run build && npm run preview`).
// Usage: node tools/screenshots.mjs  → demo/*.png. Uses a made-up person.
import { chromium } from '@playwright/test';
const BASE = 'http://localhost:4173';
const b = await chromium.launch();
async function fill(p) {
  await p.goto(BASE + '/');
  await p.getByLabel('Họ tên khai sinh').fill('Nguyễn Văn An');
  await p.getByLabel('Ngày', { exact: true }).fill('21'); await p.getByLabel('Tháng', { exact: true }).fill('3'); await p.getByLabel('Năm', { exact: true }).fill('1998');
  await p.getByLabel('Giờ sinh', { exact: true }).fill('09:30'); await p.getByText('Nữ', { exact: true }).click();
  await p.getByRole('combobox', { name: 'Nơi sinh' }).fill('ha noi'); await p.getByRole('listbox', { name: 'Gợi ý nơi sinh' }).getByRole('option').first().click();
}
const desk = await b.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1.5, colorScheme: 'light' });
await fill(desk); await desk.evaluate(() => { document.activeElement?.blur(); scrollTo(0, 0); }); await desk.waitForTimeout(200);
await desk.screenshot({ path: 'demo/form.png' });
await desk.getByRole('button', { name: 'Lập lá số' }).click(); await desk.locator('.drum, svg.chart-svg').first().waitFor(); await desk.waitForTimeout(600);
await desk.screenshot({ path: 'demo/overview.png' });
// Each tab is shot scrolled to where its readings start (the chart column stays pinned on desktop), so the symbols,
// takeaways and the chosen palace, point, zone or pillar show; `pick` chooses something first.
async function toReadings(p, selector) {
  await p.evaluate((sel) => { const el = [...document.querySelectorAll(sel)].find((e) => e.getBoundingClientRect().height); el?.scrollIntoView({ block: 'start' }); scrollBy(0, -110); }, selector);
  await p.waitForTimeout(400);
}
for (const [tab, file, pick, anchor] of [
  ['Tử Vi', 'tuvi', null, null],
  ['Bản đồ sao', 'western', async () => desk.locator('table.data tr', { hasText: 'Mặt Trăng' }).first().click(), '.section-title'],
  ['Thần số học', 'numerology', null, null],
  ['Ma Trận Định Mệnh', 'matrix', null, null],
  ['Bát Tự', 'bazi', async () => desk.locator('thead .pl-col', { hasText: 'Tháng' }).click(), '.pl-card'],
]) {
  await desk.getByRole('tab', { name: new RegExp(tab) }).first().click(); await desk.waitForTimeout(700);
  if (pick) { await pick(); await desk.waitForTimeout(300); }
  if (anchor) await toReadings(desk, anchor); else { await desk.evaluate(() => scrollTo(0, 0)); await desk.waitForTimeout(200); }
  await desk.screenshot({ path: `demo/${file}.png` });
}
const phone = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: 'dark', isMobile: true, hasTouch: true });
await fill(phone); await phone.getByRole('button', { name: 'Lập lá số' }).click(); await phone.locator('svg.chart-svg').first().waitFor(); await phone.waitForTimeout(600);
// phone: scrolled into the readings, so the pinned strip of choices shows above the cards
await toReadings(phone, '.panel'); await phone.evaluate(() => scrollBy(0, 40)); await phone.waitForTimeout(400);
await phone.screenshot({ path: 'demo/phone-overview.png' });
await phone.getByRole('tab', { name: /Tử Vi/ }).first().click(); await phone.waitForTimeout(700);
await toReadings(phone, '.panel'); await phone.evaluate(() => scrollBy(0, 40)); await phone.waitForTimeout(400);
await phone.screenshot({ path: 'demo/phone-tuvi.png' });
await b.close();
