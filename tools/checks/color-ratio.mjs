// Dev-only: measures the 60/30/10 colour split (pale bronze / deep bronze shell and text / bright accent) of the main
// screens in the first viewport. Usage: npm run build && npm run preview, then node tools/checks/color-ratio.mjs
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const T = process.env.TEMP;
const b = await chromium.launch();
const pages = [];
for (const [vpName, vp, scheme] of [['desk', { width: 1440, height: 900 }, 'light'], ['phone', { width: 390, height: 844 }, 'light'], ['desk-dark', { width: 1440, height: 900 }, 'dark']]) {
  const p = await b.newPage({ viewport: vp, colorScheme: scheme, isMobile: vp.width < 500 });
  await p.goto('http://localhost:4173/'); await p.evaluate(() => localStorage.clear()); await p.goto('http://localhost:4173/');
  await p.screenshot({ path: `${T}/r-${vpName}-form.png` }); pages.push(`${vpName}-form`);
  await p.getByLabel('Họ tên khai sinh').fill('Lý Xuân An');
  await p.getByLabel('Ngày', { exact: true }).fill('1'); await p.getByLabel('Tháng', { exact: true }).fill('6'); await p.getByLabel('Năm', { exact: true }).fill('2006');
  await p.getByLabel('Giờ sinh', { exact: true }).fill('10:00'); await p.getByText('Nữ', { exact: true }).click();
  await p.getByRole('combobox', { name: 'Nơi sinh' }).fill('ha noi'); await p.getByRole('listbox', { name: 'Gợi ý nơi sinh' }).getByRole('option').first().click();
  await p.getByRole('button', { name: 'Lập lá số' }).click(); await p.locator('svg.chart-svg').first().waitFor(); await p.waitForTimeout(400);
  for (const t of ['Tổng hợp', 'Tử Vi', 'Thần số học']) {
    await p.getByRole('tab', { name: new RegExp(t) }).first().click(); await p.waitForTimeout(300);
    const n = `${vpName}-${t.replace(/\s/g, '')}`; await p.screenshot({ path: `${T}/r-${n}.png` }); pages.push(n);
  }
}
await b.close();
const dark = (n) => n.includes('dark');
for (const n of pages) {
  const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', `${T}/r-${n}.png`, '-vf', 'scale=iw/4:-1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']);
  let neu = 0, sec = 0, acc = 0;
  for (let i = 0; i < raw.length; i += 3) {
    const r = raw[i] / 255, g = raw[i + 1] / 255, bl = raw[i + 2] / 255;
    const mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), l = (mx + mn) / 2, c = mx - mn;
    // Light: 60 = pale bronze tints (ground, cards), 30 = the deep bronze shell and text, 10 = bright accent pixels.
    // (the light bronze view-bar band, l > 0.78 with a soft tint, is a supporting surface: counted in the 30)
    if (!dark(n)) { if (l < 0.36 && c < 0.3) sec++; else if (l > 0.78 && c >= 0.12 && c < 0.22) sec++; else if (c >= 0.12) acc++; else if (l > 0.88) neu++; else sec++; }
    // Dark: 60 = the dark surfaces (ground and cards), 30 = the lifted shell, lines and light text, 10 = coloured pixels.
    else { if (l < 0.115) neu++; else if (l < 0.36 && c < 0.3) sec++; else if (c >= 0.12) acc++; else sec++; }
  }
  const tot = neu + sec + acc, pc = (x) => Math.round((x / tot) * 100);
  console.log(`${n.padEnd(24)} dominant ${pc(neu)}%  secondary ${pc(sec)}%  accent ${pc(acc)}%`);
}
