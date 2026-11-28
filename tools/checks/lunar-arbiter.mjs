// Who is right when the HND formula, @nghiavuive and lunar-javascript disagree? Arbiter = exact astronomy.
import { solarToLunar, jdFromDate, jdToDate } from './lunar-vn.mjs';
import { makeConverter } from './lunar-precise.mjs';
import { SolarDate } from '@nghiavuive/lunar_date_vi';
import lj from 'lunar-javascript';

const eq = (a, b) => a.day === b.day && a.month === b.month && a.year === b.year && a.leap === b.leap;
const ng = (d, m, y) => { const g = new SolarDate({ day: d, month: m, year: y }).toLunarDate().get(); return { day: g.day, month: g.month, year: g.year, leap: !!g.leap_month }; };
const cn = (d, m, y) => { const l = lj.Solar.fromYmd(y, m, d).getLunar(); return { day: l.getDay(), month: Math.abs(l.getMonth()), year: l.getYear(), leap: l.getMonth() < 0 }; };
const vnExact = makeConverter(1900, 2100, 7), cnExact = makeConverter(1900, 2100, 8);

const c = { formulaVsExact: 0, ngVsExact: 0, cnLibVsExactCn: 0 };
const yearsF = new Set(), yearsN = new Set(), yearsC = new Set();
for (let jd = jdFromDate(1, 1, 1900); jd <= jdFromDate(31, 12, 2100); jd++) {
  const [d, m, y] = jdToDate(jd), e = vnExact(jd);
  if (!eq(solarToLunar(d, m, y, 7), e)) { c.formulaVsExact++; yearsF.add(y); }
  if (!eq(ng(d, m, y), e)) { c.ngVsExact++; yearsN.add(y); }
  if (!eq(cn(d, m, y), cnExact(jd))) { c.cnLibVsExactCn++; yearsC.add(y); }
}
const yrs = (s) => [...s].slice(0, 25).join(',') + (s.size > 25 ? ` …(+${s.size - 25})` : '');
console.log('Days differing from exact-astronomy calendar, 1900-2100:');
console.log(`  HND formula (own port, tz7):      ${c.formulaVsExact}  years: ${yrs(yearsF)}`);
console.log(`  @nghiavuive/lunar_date_vi (tz7):  ${c.ngVsExact}  years: ${yrs(yearsN)}`);
console.log(`  lunar-javascript vs exact tz8:    ${c.cnLibVsExactCn}  years: ${yrs(yearsC)}`);
