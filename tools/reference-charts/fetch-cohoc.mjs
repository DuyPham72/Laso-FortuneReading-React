// Dev-only: fetch reference Tử Vi charts from tuvi.cohoc.net (Vietnamese school) for made-up birth moments.
// Usage: node tools/reference-charts/fetch-cohoc.mjs  → tools/reference-charts/raw/cohoc/*.json
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
const out = new URL('./raw/cohoc/', import.meta.url); mkdirSync(out, { recursive: true });
let seed = 20261128; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
const cases = [];
// 26 spread-out random moments 1930–2020
for (let i = 0; i < 26; i++) cases.push({ y: 1930 + rnd(91), m: 1 + rnd(12), d: 1 + rnd(28), h: rnd(23), male: rnd(2) === 1 });
// leap lunar months (2009 nhuận 5, 2017 nhuận 6, 2020 nhuận 4, 2001 nhuận 4)
cases.push({ y: 2009, m: 7, d: 2, h: 10, male: true }, { y: 2017, m: 8, d: 10, h: 15, male: false },
  { y: 2020, m: 6, d: 10, h: 6, male: false }, { y: 2001, m: 6, d: 5, h: 20, male: true });
// Canh and Nhâm years (Tứ Hóa differs between schools)
cases.push({ y: 1980, m: 9, d: 14, h: 9, male: true }, { y: 1990, m: 3, d: 3, h: 13, male: false },
  { y: 1992, m: 11, d: 21, h: 17, male: true }, { y: 1972, m: 5, d: 30, h: 4, male: false }, { y: 2000, m: 8, d: 8, h: 21, male: true });
// Tý hour, both halves (00:30 and 23:30 next-day boundary)
cases.push({ y: 1985, m: 4, d: 12, h: 0, mi: 30, male: true }, { y: 1985, m: 4, d: 11, h: 23, mi: 30, male: true });
// Tết boundary and an old date
cases.push({ y: 1996, m: 2, d: 18, h: 12, male: false }, { y: 1996, m: 2, d: 19, h: 12, male: false }, { y: 1945, m: 9, d: 2, h: 14, male: true });
for (const [i, c] of cases.entries()) {
  const id = `${String(i).padStart(2, '0')}-${c.y}-${c.m}-${c.d}-${c.h}h-${c.male ? 'nam' : 'nu'}`;
  const file = new URL(`${id}.json`, out); if (existsSync(file)) continue;
  // The site's own form turns 23:xx into the next solar day at Tý; mirror it so the request matches the site.
  let { y, m, d, h } = c; let gio;
  if (h === 23) { const t = new Date(Date.UTC(y, m - 1, d + 1)); y = t.getUTCFullYear(); m = t.getUTCMonth() + 1; d = t.getUTCDate(); gio = 4; }
  else gio = (Math.ceil(h / 2) + 4) % 12;
  const q = new URLSearchParams({ version: '20211215', hoten: 'Test', isDuong: '1', isNam: c.male ? '1' : '0', gio: String(gio), ngay: String(d), thang: String(m), nam: String(y), mau: '1', luuthaitue: '1', gioDH: String(h), gioDM: String(c.mi ?? 0), kieuls: '0', anTuHoa: '0' });
  const res = await fetch(`https://tuvi.cohoc.net/Core.html?${q}`, { headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://tuvi.cohoc.net/lap-la-so-tu-vi.html' } });
  const body = await res.json();
  writeFileSync(file, JSON.stringify({ input: c, request: Object.fromEntries(q), response: body }, null, 1));
  console.log(id, body.Info?.Nam, body.Info?.Thang + '/' + body.Info?.Ngay, body.Info?.Gio);
  await new Promise((r) => setTimeout(r, 1000));
}
