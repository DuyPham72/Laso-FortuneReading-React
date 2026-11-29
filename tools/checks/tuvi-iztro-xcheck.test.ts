// Dev-only cross-check, skipped in the normal test run: palace stems (can cung), lưu sao and Lưu Tứ Hóa vs iztro
// on 400 random charts. Run: XCHECK=1 npx vitest run tools/checks/tuvi-iztro-xcheck.test.ts --silent=false
import { it, expect } from 'vitest';
import { astro } from 'iztro';
import { normalizeBirth } from '../../engines/src/time/index.js';
import { tuvi } from '../../engines/src/tuvi/index.js';

const BR = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const IZ: Record<string, string> = { LuuLocTon: 'Lưu Lộc', LuuKinhDuong: 'Lưu Dương', LuuDaLa: 'Lưu Đà', LuuThienMa: 'Lưu Mã' };
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

it.skipIf(!process.env.XCHECK)('can cung, lưu sao, Lưu Tứ Hóa match iztro', { timeout: 120000 }, () => {
  let n = 0; const bad: string[] = [];
  for (let i = 0; i < 400; i++) {
    const y = 1930 + Math.floor(rnd() * 80), mo = 1 + Math.floor(rnd() * 12), d = 1 + Math.floor(rnd() * 28), h = Math.floor(rnd() * 12) * 2 + 1;
    const fy = 2000 + Math.floor(rnd() * 50), g = rnd() < 0.5 ? 'male' : 'female';
    const m = normalizeBirth({ date: { kind: 'solar', y, m: mo, d }, time: { h, mi: 30 }, gender: g, place: { name: 'Hà Nội', lat: 21.025, lon: 105.841, country: 'VN' }, options: { utcOffsetMinutes: 420 } });
    const r = tuvi(m, { forYear: fy });
    const c = astro.bySolar(`${y}-${mo}-${d}`, Math.floor((h + 1) / 2) % 12, g === 'male' ? '男' : '女', true, 'vi-VN');
    if (c.rawDates.lunarDate.lunarYear !== m.lunar.year) continue; // Vietnamese and Chinese Tết on different days
    n++;
    const izStem = Object.fromEntries(c.palaces.map((p) => [p.earthlyBranch, p.heavenlyStem]));
    const hy = c.horoscope(`${fy}-7-1`, 2).yearly;
    const where = (name: string) => hy.stars!.findIndex((x) => x.some((s) => s.name === name));
    const ok = r.palaces.every((p) => izStem[BR[p.branch]!] === p.stem)
      && r.annual!.stars.filter((x) => IZ[x.key]).every((x) => (where(IZ[x.key]!) + 2) % 12 === x.palace)
      && r.annual!.tuHoa.map((x) => x.star.toLowerCase()).join() === hy.mutagen.map((x) => x.toLowerCase()).join();
    if (!ok) bad.push(`${y}-${mo}-${d} h${h} ${g} năm ${fy}`);
  }
  console.log(`iztro: ${n} charts compared; mismatches: ${bad.length}`);
  expect(bad).toEqual([]);
});
