import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { SolarDate } from '@nghiavuive/lunar_date_vi';
import { lunarToSolar, lunarFromJdn, jdnFromLunar, leapMonthOf, solarToLunar } from './lunar.js';
import { jdnFromYmd, ymdFromJdn } from './jdn.js';

const tet = (y: number, tz: number) => lunarToSolar({ year: y, month: 1, day: 1, leap: false }, tz);

describe('Tết (brief §3.4 checkpoints)', () => {
  it.each([
    [1985, { y: 1985, m: 1, d: 21 }, { y: 1985, m: 2, d: 20 }],
    [2007, { y: 2007, m: 2, d: 17 }, { y: 2007, m: 2, d: 18 }],
    [2030, { y: 2030, m: 2, d: 2 }, { y: 2030, m: 2, d: 3 }],
    [1968, { y: 1968, m: 1, d: 29 }, { y: 1968, m: 1, d: 30 }], // North vs South, Tết Mậu Thân
  ])('%i: VN (UTC+7) vs UTC+8', (y, vn, cn) => {
    expect(tet(y, 7)).toEqual(vn);
    expect(tet(y, 8)).toEqual(cn);
  });
});

describe('leap months', () => {
  it.each([
    [1984, 7, 0], [1984, 8, 10], [1985, 7, 2], [1985, 8, 0],
    [2006, 7, 7], [2023, 7, 2], [2025, 7, 6], [2033, 7, 11], [2033, 8, 11],
  ])('%i at UTC+%i → leap month %i', (y, tz, m) => expect(leapMonthOf(y, tz)).toBe(m));

  it('June 2006: leap month 7 starts 24/8/2006', () => {
    expect(solarToLunar({ y: 2006, m: 8, d: 24 }, 7)).toEqual({ year: 2006, month: 7, day: 1, leap: true });
    expect(solarToLunar({ y: 2006, m: 6, d: 15 }, 7)).toMatchObject({ year: 2006, month: 5, leap: false });
  });

  it('rejects a leap month that does not exist', () => {
    expect(() => jdnFromLunar({ year: 2007, month: 3, day: 1, leap: true }, 7)).toThrow(/does not exist/);
    expect(() => jdnFromLunar({ year: 2007, month: 1, day: 31, leap: false }, 7)).toThrow(/does not exist/);
  });
});

describe('near-midnight new moons (HND short formula returned day 0 here)', () => {
  it.each([[2054, 5, 7], [2062, 4, 9], [2072, 12, 9], [2085, 10, 18]])('%i-%i-%i has a valid lunar day', (y, m, d) => {
    const l = solarToLunar({ y, m, d }, 7);
    expect(l.day).toBeGreaterThanOrEqual(1);
    expect(l.day).toBeLessThanOrEqual(30);
  });
});

describe('cross-check vs Hồ Ngọc Đức tables (@nghiavuive/lunar_date_vi)', () => {
  const hnd = (j: number) => {
    const { y, m, d } = ymdFromJdn(j);
    const g = new SolarDate({ day: d, month: m, year: y }).toLunarDate().get();
    return { year: g.year, month: g.month, day: g.day, leap: !!g.leap_month };
  };
  const sweep = (from: number, to: number, tz: number) => {
    const bad: string[] = [];
    for (let j = jdnFromYmd({ y: from, m: 1, d: 1 }); j <= jdnFromYmd({ y: to, m: 12, d: 31 }); j++) {
      const a = lunarFromJdn(j, tz), b = hnd(j);
      if (a.year !== b.year || a.month !== b.month || a.day !== b.day || a.leap !== b.leap) bad.push(JSON.stringify(ymdFromJdn(j)));
    }
    return bad;
  };
  it('1968–2050 at UTC+7: identical every day', () => expect(sweep(1968, 2050, 7)).toEqual([]), 60_000);
  it('1930–1967 at UTC+8: identical every day', () => expect(sweep(1930, 1967, 8)).toEqual([]), 60_000);
});

describe('properties', () => {
  it('solar → lunar → solar round-trips (1900–2100, both meridians)', () => {
    const lo = jdnFromYmd({ y: 1900, m: 1, d: 1 }), hi = jdnFromYmd({ y: 2100, m: 12, d: 31 });
    fc.assert(fc.property(fc.integer({ min: lo, max: hi }), fc.constantFrom(7, 8), (j, tz) => jdnFromLunar(lunarFromJdn(j, tz), tz) === j), { numRuns: 2000 });
  });
  it('months are 29 or 30 days and numbered 1–12', () => {
    fc.assert(fc.property(fc.integer({ min: jdnFromYmd({ y: 1900, m: 1, d: 1 }), max: jdnFromYmd({ y: 2100, m: 1, d: 1 }) }), (j) => {
      const l = lunarFromJdn(j, 7);
      return l.month >= 1 && l.month <= 12 && l.day >= 1 && l.day <= 30;
    }), { numRuns: 2000 });
  });
});
