// Phase 0 spike: VN lunar (Ho Ngoc Duc, own port) vs @nghiavuive/lunar_date_vi vs lunar-javascript (CN).
import { solarToLunar, lunarToSolar, jdFromDate, jdToDate } from './lunar-vn.mjs';
import { SolarDate } from '@nghiavuive/lunar_date_vi';
import lj from 'lunar-javascript';
const { Solar } = lj;

const fmt = (l) => `${l.day}/${l.month}${l.leap ? 'N' : ''}/${l.year}`;
const cn = (d, m, y) => { const l = Solar.fromYmd(y, m, d).getLunar(); return { day: l.getDay(), month: Math.abs(l.getMonth()), year: l.getYear(), leap: l.getMonth() < 0 }; };
const ng = (d, m, y) => { const g = new SolarDate({ day: d, month: m, year: y }).toLunarDate().get(); return { day: g.day, month: g.month, year: g.year, leap: !!g.leap_month }; };
const eq = (a, b) => a.day === b.day && a.month === b.month && a.year === b.year && a.leap === b.leap;

// 1. Brief's reference points: Tet (1/1 lunar) in VN and CN.
const tet = { 1985: ['21/1', '20/2'], 2007: ['17/2', '18/2'], 2030: ['2/2', '3/2'] };
let fail = 0;
for (const [y, [vn, cnExp]] of Object.entries(tet)) {
  const vnGot = lunarToSolar(1, 1, +y, false, 7), cnGot = lunarToSolar(1, 1, +y, false, 8);
  const lib = (() => { for (let jd = jdFromDate(15, 1, +y); ; jd++) { const [d, m, yy] = jdToDate(jd); const c = cn(d, m, yy); if (c.day === 1 && c.month === 1 && !c.leap) return `${d}/${m}`; } })();
  const s = (a) => `${a[0]}/${a[1]}`;
  const ok = s(vnGot) === vn && s(cnGot) === cnExp && lib === cnExp;
  if (!ok) fail++;
  console.log(`Tet ${y}: VN own=${s(vnGot)} (exp ${vn}) | CN own tz8=${s(cnGot)} lunar-javascript=${lib} (exp ${cnExp}) ${ok ? 'OK' : 'FAIL'}`);
}

// 2. Leap months per year (VN own vs CN lib), around the brief's checkpoints.
for (const y of [1984, 1985, 2006, 2023, 2025, 2033]) {
  const leapOf = (f) => { for (let jd = jdFromDate(1, 1, y); jd < jdFromDate(1, 1, y + 1); jd++) { const [d, m, yy] = jdToDate(jd); const l = f(d, m, yy); if (l.leap && l.day === 1) return `${l.month} (from ${d}/${m})`; } return '-'; };
  console.log(`Leap month in solar ${y}: VN=${leapOf((d, m, yy) => solarToLunar(d, m, yy, 7))} | CN=${leapOf(cn)}`);
}

// 3. Daily sweep 1900-2100: own tz7 vs nghiavuive; own tz8 vs lunar-javascript; VN vs CN; round-trip.
let nOwnNg = 0, nOwnCn = 0, nVnCn = 0, nRt = 0, days = 0;
const firstDiff = {};
for (let jd = jdFromDate(1, 1, 1900); jd <= jdFromDate(31, 12, 2100); jd++, days++) {
  const [d, m, y] = jdToDate(jd);
  const vn = solarToLunar(d, m, y, 7), cn8 = solarToLunar(d, m, y, 8), c = cn(d, m, y);
  if (!eq(vn, ng(d, m, y))) { nOwnNg++; firstDiff.ng ??= `${d}/${m}/${y} own=${fmt(vn)} ng=${fmt(ng(d, m, y))}`; }
  if (!eq(cn8, c)) { nOwnCn++; firstDiff.cn ??= `${d}/${m}/${y} own8=${fmt(cn8)} lj=${fmt(c)}`; }
  if (!eq(vn, c)) nVnCn++;
  const back = lunarToSolar(vn.day, vn.month, vn.year, vn.leap, 7);
  if (!back || back[0] !== d || back[1] !== m || back[2] !== y) { nRt++; firstDiff.rt ??= `${d}/${m}/${y}`; }
}
console.log(`\nSweep 1900-2100 (${days} days):`);
console.log(`  own VN vs @nghiavuive/lunar_date_vi: ${nOwnNg} days differ`, firstDiff.ng ?? '');
console.log(`  own tz8 vs lunar-javascript (CN):   ${nOwnCn} days differ`, firstDiff.cn ?? '');
console.log(`  VN vs CN calendar:                  ${nVnCn} days differ (${(100 * nVnCn / days).toFixed(2)}%)`);
console.log(`  VN round-trip solar->lunar->solar:  ${nRt} failures`, firstDiff.rt ?? '');
process.exitCode = fail || nRt ? 1 : 0;
