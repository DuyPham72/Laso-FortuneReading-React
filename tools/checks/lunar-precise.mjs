// Same Vietnamese/Chinese lunisolar rules as Ho Ngoc Duc, but new moons and solar terms come from
// astronomy-engine (exact) instead of the short Meeus series. Used as an arbiter.
import * as A from 'astronomy-engine';

const localJdn = (t, tz) => Math.floor(t.ut + 2451545.0 + 0.5 + tz / 24);

export function buildMonths(fromYear, toYear, tz) {
  const newMoons = [];
  for (let t = A.SearchMoonPhase(0, new Date(Date.UTC(fromYear - 1, 9, 1)), 40); t.date.getUTCFullYear() <= toYear + 1; t = A.SearchMoonPhase(0, t.AddDays(1), 40))
    newMoons.push(localJdn(t, tz));
  // principal terms (zhongqi): sun longitude multiple of 30
  const terms = [];
  for (let y = fromYear - 1; y <= toYear + 1; y++)
    for (let lon = 0; lon < 360; lon += 30) {
      const t = A.SearchSunLongitude(lon, new Date(Date.UTC(y, 0, 1)), 366);
      if (t && t.date.getUTCFullYear() === y) terms.push({ jdn: localJdn(t, tz), lon, year: y });
    }
  terms.sort((a, b) => a.jdn - b.jdn);
  const startOf = (jdn) => { let s; for (const nm of newMoons) { if (nm <= jdn) s = nm; else break; } return s; };
  const m11 = {};
  for (const t of terms) if (t.lon === 270) m11[t.year] = startOf(t.jdn);
  const months = [];
  for (let y = fromYear; y <= toYear + 1; y++) {
    const starts = newMoons.filter((nm) => nm >= m11[y - 1] && nm < m11[y]);
    const hasTerm = (i) => { const a = starts[i], b = starts[i + 1] ?? m11[y]; return terms.some((t) => t.jdn >= a && t.jdn < b); };
    let leapIdx = -1;
    if (starts.length === 13) for (let i = 1; i < 13; i++) if (!hasTerm(i)) { leapIdx = i; break; }
    let num = 11;
    starts.forEach((s, i) => {
      const leap = i === leapIdx;
      if (i > 0 && !leap) num = num === 12 ? 1 : num + 1;
      months.push({ start: s, month: num, year: num >= 11 ? y - 1 : y, leap });
    });
  }
  return months;
}

export function makeConverter(fromYear, toYear, tz) {
  const months = buildMonths(fromYear, toYear, tz);
  return (jdn) => {
    let lo = 0, hi = months.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (months[mid].start <= jdn) lo = mid; else hi = mid - 1; }
    const m = months[lo];
    return { day: jdn - m.start + 1, month: m.month, year: m.year, leap: m.leap };
  };
}
