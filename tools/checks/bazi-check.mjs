// Bat Tu spike: lunar-javascript computes jieqi in Beijing time (UTC+8). Check (1) jieqi accuracy vs
// astronomy-engine, (2) what happens to a Vietnam (UTC+7) birth near Lap Xuan with and without an adapter.
import * as A from 'astronomy-engine';
import lj from 'lunar-javascript';
const { Solar } = lj;

// (1) jieqi times 1930-2050: lunar-javascript table (Beijing) vs astronomy-engine.
let maxDiff = 0, worst = '', n = 0;
for (let y = 1930; y <= 2050; y++) {
  const table = Solar.fromYmd(y, 6, 1).getLunar().getJieQiTable();
  for (const [name, s] of Object.entries(table)) {
    const libUtc = Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) - 8 * 3600e3;
    const lon = A.SunPosition(new Date(libUtc)).elon; // apparent ecliptic longitude, of date
    const target = Math.round(lon / 15) * 15;
    const t = A.SearchSunLongitude(target % 360, new Date(libUtc - 2 * 864e5), 4);
    if (!t) continue;
    const d = Math.abs(t.date.getTime() - libUtc) / 60e3;
    n++;
    if (d > maxDiff) { maxDiff = d; worst = `${name} ${y}`; }
  }
}
console.log(`(1) ${n} jieqi 1930-2050: max |lunar-javascript - astronomy-engine| = ${maxDiff.toFixed(1)} min (${worst})`);

// (2) VN births near Lap Xuan (sun 315 deg). Truth: year/month pillar flips at the absolute instant.
const pillars = (y, m, d, h, mi) => { const e = Solar.fromYmdHms(y, m, d, h, mi, 0).getLunar().getEightChar(); return [e.getYear(), e.getMonth(), e.getDay(), e.getTime()]; };
console.log('\n(2) VN births near Lap Xuan, wall clock UTC+7:');
for (const y of [1990, 2000, 2024, 2025]) {
  const lx = A.SearchSunLongitude(315, new Date(Date.UTC(y, 0, 25)), 20).date; // UTC instant
  for (const offMin of [-40, +20]) {
    const utc = new Date(lx.getTime() + offMin * 60e3);
    const vn = new Date(utc.getTime() + 7 * 3600e3), bj = new Date(utc.getTime() + 8 * 3600e3);
    const g = (D) => [D.getUTCFullYear(), D.getUTCMonth() + 1, D.getUTCDate(), D.getUTCHours(), D.getUTCMinutes()];
    const naive = pillars(...g(vn));               // pass VN wall time as if it were Beijing time
    const bjP = pillars(...g(bj));                 // absolute instant expressed in Beijing time
    const adapter = [bjP[0], bjP[1], ...naive.slice(2)]; // year/month by instant, day/hour by local time
    const truthYear = offMin < 0 ? 'before' : 'after';
    const flag = naive[0] !== adapter[0] ? '  <-- naive WRONG year+month pillar' : '';
    console.log(`  ${g(vn).join('-')} VN (${Math.abs(offMin)} min ${truthYear} Lap Xuan): naive=${naive.join(' ')} | adapter=${adapter.join(' ')}${flag}`);
  }
}
