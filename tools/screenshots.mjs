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
const desk = await b.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1.5, colorScheme: 'light' });
await fill(desk); await desk.evaluate(() => { document.activeElement?.blur(); scrollTo(0, 0); }); await desk.waitForTimeout(200);
await desk.screenshot({ path: 'demo/form.png' });
await desk.getByRole('button', { name: 'Lập lá số' }).click(); await desk.locator('.drum, svg.chart-svg').first().waitFor(); await desk.waitForTimeout(600);
await desk.screenshot({ path: 'demo/overview.png' });
for (const [tab, file] of [['Tử Vi', 'tuvi'], ['Bản đồ sao', 'western'], ['Thần số học', 'numerology'], ['Ma Trận Định Mệnh', 'matrix'], ['Bát Tự', 'bazi']]) {
  await desk.getByRole('tab', { name: new RegExp(tab) }).first().click(); await desk.waitForTimeout(700);
  await desk.screenshot({ path: `demo/${file}.png` });
}
const phone = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: 'dark', isMobile: true, hasTouch: true });
await fill(phone); await phone.getByRole('button', { name: 'Lập lá số' }).click(); await phone.locator('svg.chart-svg').first().waitFor(); await phone.waitForTimeout(600);
await phone.evaluate(() => scrollTo(0, 0)); await phone.waitForTimeout(200);
await phone.screenshot({ path: 'demo/phone-overview.png' });
await phone.getByRole('tab', { name: /Tử Vi/ }).first().click(); await phone.waitForTimeout(700);
await phone.evaluate(() => scrollTo(0, 0)); await phone.waitForTimeout(200);
await phone.screenshot({ path: 'demo/phone-tuvi.png' });
await b.close();
