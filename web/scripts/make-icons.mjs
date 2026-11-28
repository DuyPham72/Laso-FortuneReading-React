// Renders the favicon and app icons (the Ngọc Lũ drum mark in bronze on the shell colour). Dev-only.
// Usage: node web/scripts/make-icons.mjs   (Node 23.6+ for the .ts import)
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { drumMarkSvg } from '../src/charts/drum.ts';

const out = join(dirname(fileURLToPath(import.meta.url)), '../public');
const SHELL = '#2f2a24', BRONZE = '#c08a4a';

// favicon: the small mark on a round shell disc
writeFileSync(join(out, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="100" fill="${SHELL}"/><g transform="translate(14 14) scale(.86)">${drumMarkSvg('small', BRONZE)}</g></svg>\n`);
console.log('wrote favicon.svg');

/** `pad` shrinks the drawing into the maskable safe zone (inner 80%). */
const svg = (pad, detail) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
  <rect width="200" height="200" fill="${SHELL}"/>
  <g transform="translate(${pad} ${pad}) scale(${(200 - 2 * pad) / 200})">${drumMarkSvg(detail, BRONZE)}</g></svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, pad, detail] of [['icon-192.png', 192, 10, 'full'], ['icon-512.png', 512, 10, 'full'], ['icon-maskable-512.png', 512, 28, 'full'], ['apple-touch-icon.png', 180, 16, 'medium']]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0">${svg(pad, detail)}</body></html>`);
  await page.screenshot({ path: join(out, name), omitBackground: false });
  console.log('wrote', name);
}
await browser.close();
