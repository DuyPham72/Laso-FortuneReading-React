// (a) Does @nghiavuive follow UTC+8 before 1968 (historical VN practice)?
// (b) For years where the HND formula disagrees with exact astronomy, how close to local midnight is the event?
import * as A from 'astronomy-engine';
import { jdFromDate, jdToDate, solarToLunar } from './lunar-vn.mjs';
import { makeConverter } from './lunar-precise.mjs';
import { SolarDate } from '@nghiavuive/lunar_date_vi';

const eq = (a, b) => a.day === b.day && a.month === b.month && a.year === b.year && a.leap === b.leap;
const ng = (d, m, y) => { const g = new SolarDate({ day: d, month: m, year: y }).toLunarDate().get(); return { day: g.day, month: g.month, year: g.year, leap: !!g.leap_month }; };
const e7 = makeConverter(1900, 2100, 7), e8 = makeConverter(1900, 2100, 8);

const tally = {};
for (let jd = jdFromDate(1, 1, 1900); jd <= jdFromDate(31, 12, 2100); jd++) {
  const [d, m, y] = jdToDate(jd), n = ng(d, m, y);
  const era = y < 1968 ? '1900-1967' : '1968-2100';
  tally[era] ??= { days: 0, ngEq7: 0, ngEq8: 0 };
  tally[era].days++;
  if (eq(n, e7(jd))) tally[era].ngEq7++;
  if (eq(n, e8(jd))) tally[era].ngEq8++;
}
console.log('@nghiavuive agreement with exact calendars:');
for (const [era, t] of Object.entries(tally)) console.log(`  ${era}: =UTC+7 ${t.ngEq7}/${t.days}, =UTC+8 ${t.ngEq8}/${t.days}`);

// (b) margins for HND-formula disagreements: list first differing day per month and nearest new moon / term time.
console.log('\nHND formula vs exact (tz7), nearest event to local midnight:');
const seen = new Set();
for (let jd = jdFromDate(1, 1, 1900); jd <= jdFromDate(31, 12, 2100); jd++) {
  const [d, m, y] = jdToDate(jd);
  const f = solarToLunar(d, m, y, 7), x = e7(jd);
  if (eq(f, x)) continue;
  const key = `${y}-${f.month}-${x.month}-${f.leap}-${x.leap}`;
  if (seen.has(key)) continue;
  seen.add(key);
  const date = new Date(Date.UTC(y, m - 1, d) - 7 * 3600e3);
  const nm = A.SearchMoonPhase(0, new Date(date.getTime() - 3 * 864e5), 6);
  const loc = nm ? new Date(nm.date.getTime() + 7 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : '-';
  console.log(`  ${d}/${m}/${y}: formula=${f.day}/${f.month}${f.leap ? 'N' : ''} exact=${x.day}/${x.month}${x.leap ? 'N' : ''}  new moon (UTC+7) ${loc}`);
}
