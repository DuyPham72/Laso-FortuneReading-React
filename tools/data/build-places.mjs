// Build the offline place index from GeoNames dumps (CC-BY 4.0, https://www.geonames.org/).
// Usage: node tools/data/build-places.mjs <dir with VN.txt, cities15000.txt, countryInfo.txt>
// Output: src/time/data/places-vn.json, places-world.json
//   row = [name, searchKey, lat, lon, label, ianaZone]
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src) throw new Error('pass the GeoNames dump directory');
const out = join(dirname(fileURLToPath(import.meta.url)), '../../engines/src/time/data');
const rows = (f) => readFileSync(join(src, f), 'utf8').split('\n').filter(Boolean).map((l) => l.split('\t'));
export const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const round = (x) => Math.round(+x * 1000) / 1000;
const latin = (s) => /^[\p{Script=Latin}\d\s.'’()-]+$/u.test(s);
const PREFIX = /^(Tỉnh|Thành Phố|Thành phố|Huyện|Thị Xã|Thị xã|Thị Trấn|Thị trấn|Quận)\s+/;
const clean = (n) => n.replace(PREFIX, '').replace(/ Province$/, '').replace(/ \(HCMC\)$/, '').replace(/ City$/, '').replace(/Ð/g, 'Đ');
/** GeoNames' newer rows lack diacritics ("Quang Tri"); take the accented alternate name when there is one. */
const VI = /[ăâđêôơưàáạảãầấậẩẫằắặẳẵèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
const OFFICIAL = Object.fromEntries([['hanoi', 'Hà Nội'], ['haiphong', 'Hải Phòng'], ...['Hà Nội', 'Hải Phòng', 'Đắk Lắk', 'Lâm Đồng', 'Đồng Nai', 'Đồng Tháp', 'Vĩnh Long', 'Cà Mau'].map((n) => [fold(n), n])]);
const vnName = (r) => {
  const n = clean(r[1]);
  if (OFFICIAL[fold(n)]) return OFFICIAL[fold(n)];
  if (VI.test(n)) return n;
  const alt = (r[3] ?? '').split(',').map(clean).find((a) => VI.test(a) && fold(a) === fold(n));
  return alt ?? n;
};

// --- Vietnam
const vn = rows('VN.txt');
const adm1 = new Map(vn.filter((r) => r[7] === 'ADM1').map((r) => [r[10], vnName(r)]));
const vnOut = [];
const seen = new Set();
for (const r of vn) {
  const code = r[7];
  let label;
  if (code === 'ADM1') label = 'Tỉnh/thành (sau 2025)';
  else if (code === 'ADM1H') label = 'Tỉnh/thành (tên cũ)';
  else if (code === 'PPLC' || code === 'PPLA' || code === 'PPLA2') label = adm1.get(r[10]) ?? '';
  else continue;
  const name = vnName(r);
  const dedupe = `${fold(name)}|${label}`;
  if (seen.has(dedupe)) continue;
  seen.add(dedupe);
  const keys = new Set([fold(name), fold(r[2])]);
  for (const alt of (r[3] ?? '').split(',')) if (alt && latin(alt) && alt.length < 40) keys.add(fold(clean(alt)));
  if (fold(name).includes('ho chi minh')) keys.add('sai gon');
  vnOut.push([name, [...keys].filter(Boolean).join('|'), round(r[4]), round(r[5]), label, '']);
}

// --- World (population ≥ 100k or national capital), Vietnam excluded
const countries = new Map(rows('countryInfo.txt').filter((r) => !r[0].startsWith('#')).map((r) => [r[0], r[4]]));
const world = rows('cities15000.txt')
  .filter((r) => r[8] !== 'VN' && (+r[14] >= 100000 || r[7] === 'PPLC'))
  .map((r) => [r[1], [...new Set([fold(r[1]), fold(r[2])])].join('|'), round(r[4]), round(r[5]), countries.get(r[8]) ?? r[8], r[17]]);

writeFileSync(join(out, 'places-vn.json'), JSON.stringify(vnOut));
writeFileSync(join(out, 'places-world.json'), JSON.stringify(world));
console.log(`places-vn: ${vnOut.length} rows, places-world: ${world.length} rows`);
