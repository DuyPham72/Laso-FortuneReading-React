// Dev-only: fetch reference Ma trận charts from bandosao.me for made-up birth dates (drives the public form with Playwright).
// Usage: node tools/reference-charts/fetch-bandosao.mjs [d-m-y,…]  → tools/reference-charts/raw/bandosao/*.json
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
const out = new URL('./raw/bandosao/', import.meta.url); mkdirSync(out, { recursive: true });
const dates = (process.argv[2] ?? '29-11-1987').split(',').map((s) => s.split('-').map(Number));
const b = await chromium.launch();
for (const [d, m, y] of dates) {
  const file = new URL(`${y}-${m}-${d}.json`, out); if (existsSync(file)) continue;
  const p = await b.newPage();
  let req = null, chart = null;
  p.on('request', (r) => { if (r.url().endsWith('/api/matrix-chart') && r.method() === 'POST') req = r.postData(); });
  p.on('response', async (r) => { if (/\/api\/matrix-chart\/[0-9a-f]+\/chart$/.test(r.url())) chart = await r.json(); });
  await p.goto('https://bandosao.me/matrix-ca-nhan', { waitUntil: 'networkidle' });
  const pick = async (i, v) => { await p.locator('#matrix-birth-form [role=combobox]').nth(i).click(); await p.getByRole('option', { name: v, exact: true }).click(); };
  await pick(0, `Ngày ${d}`); await pick(1, `Tháng ${m}`);
  await p.locator('#matrix-birth-form input[type=number]').fill(String(y));
  await p.getByRole('button', { name: 'Lập Matrix Destiny', exact: true }).click();
  for (let i = 0; i < 60 && !chart; i++) await p.waitForTimeout(500);
  writeFileSync(file, JSON.stringify({ date: [d, m, y], request: req, chart }, null, 1));
  console.log(d, m, y, chart ? 'ok' : 'NO CHART');
  await p.close(); await new Promise((r) => setTimeout(r, 1500));
}
await b.close();
