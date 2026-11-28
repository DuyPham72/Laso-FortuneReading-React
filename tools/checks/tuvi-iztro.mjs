// Tu Vi spike: what does iztro produce, and what breaks for Vietnamese births?
import { astro } from 'iztro';
import { heavenlyStems } from 'iztro/lib/data/heavenlyStems.js';
import { solarToLunar } from './lunar-vn.mjs';

const L = 'vi-VN';
// (1) Star inventory in one chart (vi-VN names), by category.
const chart = astro.bySolar('1990-6-15', 6, '男', true, L);
const byType = {};
for (const p of chart.palaces)
  for (const kind of ['majorStars', 'minorStars', 'adjectiveStars'])
    for (const s of p[kind]) (byType[`${kind}/${s.type}`] ??= new Set()).add(s.name);
const extra = ['changsheng12', 'boshi12', 'jiangqian12', 'suiqian12'];
for (const p of chart.palaces) for (const k of extra) (byType[k] ??= new Set()).add(p[k]);
console.log('(1) iztro star inventory (1 chart):');
for (const [k, v] of Object.entries(byType)) console.log(`  ${k} [${v.size}]: ${[...v].join(', ')}`);
console.log('  Tuan/Triet present?', JSON.stringify(chart.palaces.map((p) => p.name).slice(0, 0)), Object.keys(chart.palaces[0]).join(','));

// (2) Tu Hoa table iztro uses by default.
console.log('\n(2) iztro default Tu Hoa (stem: Loc, Quyen, Khoa, Ky):');
for (const [stem, v] of Object.entries(heavenlyStems)) console.log(`  ${stem}: ${v.mutagen.join(' ')}`);

// (3) Calendar: VN Tet 2007 = 17/2/2007; CN Tet = 18/2/2007. Same solar birth, two charts.
const vn = solarToLunar(17, 2, 2007, 7);
const a = astro.bySolar('2007-2-17', 6, '女', true, L);                       // iztro converts with CN calendar
const b = astro.byLunar(`${vn.year}-${vn.month}-${vn.day}`, 6, '女', vn.leap, true, L); // feed VN lunar date
console.log(`\n(3) Born 17/2/2007 (VN lunar ${vn.day}/${vn.month}/${vn.year}):`);
console.log(`  iztro bySolar -> lunar ${a.lunarDate}, can chi ${a.chineseDate}, Menh tai ${a.palaces.find((p) => p.name === 'Mệnh' || p.isOriginalPalace)?.earthlyBranch ?? '?'}`);
console.log(`  byLunar(VN)  -> lunar ${b.lunarDate}, can chi ${b.chineseDate}`);
const sig = (c) => c.palaces.map((p) => p.majorStars.map((s) => s.name).join('+') || '-').join(' | ');
console.log('  major stars identical?', sig(a) === sig(b));
console.log('  five-element class (Cuc):', a.fiveElementsClass, 'vs', b.fiveElementsClass);
