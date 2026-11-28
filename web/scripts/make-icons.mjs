// Renders the app icons (drum sun on the shell colour) to PNG with Playwright. Dev-only.
// Usage: node web/scripts/make-icons.mjs
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const out = join(dirname(fileURLToPath(import.meta.url)), '../public');
const ray = (cx, cy, rOut, rIn) => Array.from({ length: 24 }, (_, i) => {
  const r = i % 2 ? rIn : rOut, a = ((i * 15 - 90) * Math.PI) / 180;
  return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
}).join(' ');
/** `pad` shrinks the drawing into the maskable safe zone (inner 80%). */
const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">
  <rect width="100" height="100" fill="#2f2a24"/>
  <g transform="translate(${pad} ${pad}) scale(${(100 - 2 * pad) / 100})">
    <circle cx="50" cy="50" r="44" fill="none" stroke="#b07a3c" stroke-width="2.4"/>
    <circle cx="50" cy="50" r="37" fill="none" stroke="#3f7f6b" stroke-width="2.4"/>
    <circle cx="50" cy="50" r="31" fill="none" stroke="#8a4a2a" stroke-width="2.4"/>
    <polygon points="${ray(50, 50, 26, 10)}" fill="#b07a3c"/>
  </g></svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, pad] of [['icon-192.png', 192, 4], ['icon-512.png', 512, 4], ['icon-maskable-512.png', 512, 14], ['apple-touch-icon.png', 180, 8]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${svg(pad)}</body></html>`);
  await page.screenshot({ path: join(out, name), omitBackground: false });
  console.log('wrote', name);
}
await browser.close();
