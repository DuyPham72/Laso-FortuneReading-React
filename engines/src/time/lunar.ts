// Lunisolar calendar (Vietnamese / Chinese rules, as formalised by Hồ Ngọc Đức) computed from exact
// astronomy (astronomy-engine) instead of tables, so it is valid for any year the ephemeris covers.
// Rules:
//  1. A month starts on the civil day (at the calendar's meridian) containing the new moon.
//  2. Month 11 is the month containing the winter solstice (sun longitude 270°).
//  3. If there are 13 months between two month-11s, the first one with no principal term
//     (sun longitude a multiple of 30°) is the leap month and repeats the previous number.
import * as A from 'astronomy-engine';
import { jdnFromYmd, ymdFromJdn, type Ymd } from './jdn.js';

export interface LunarDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..30
  leap: boolean;
}

interface Month { start: number; month: number; year: number; leap: boolean }

/** Supported solar years. Outside this the ephemeris' ΔT extrapolation makes month starts unreliable. */
export const LUNAR_MIN_YEAR = 1800;
export const LUNAR_MAX_YEAR = 2300;

const J2000_JD = 2451545.0;
const toJdn = (t: A.AstroTime, tzHours: number) => Math.floor(t.ut + J2000_JD + 0.5 + tzHours / 24);
/** UTC instant of local midnight starting civil day `jdn` at `tzHours`. */
const midnightUtc = (jdn: number, tzHours: number) => new Date((jdn - 0.5 - 2440587.5 - tzHours / 24) * 864e5);
const sunSector = (jdn: number, tzHours: number) => Math.floor(A.SunPosition(midnightUtc(jdn, tzHours)).elon / 30);

function must<T>(v: T | null | undefined, what: string): T {
  if (v == null) throw new Error(`astronomy search failed: ${what}`);
  return v;
}

const m11Cache = new Map<string, number>();
/** JDN of the first day of lunar month 11 of solar year `y` (the month containing the December solstice). */
function month11Start(y: number, tzHours: number): number {
  const key = `${y}@${tzHours}`;
  const hit = m11Cache.get(key);
  if (hit !== undefined) return hit;
  const solstice = toJdn(must(A.SearchSunLongitude(270, new Date(Date.UTC(y, 11, 1)), 40), `solstice ${y}`), tzHours);
  const start = newMoonOnOrBefore(solstice, tzHours);
  m11Cache.set(key, start);
  return start;
}

function newMoonOnOrBefore(jdn: number, tzHours: number): number {
  const from = midnightUtc(jdn - 31, tzHours);
  let best = -Infinity;
  for (let t = A.SearchMoonPhase(0, from, 40); t; t = A.SearchMoonPhase(0, t.AddDays(1), 40)) {
    const d = toJdn(t, tzHours);
    if (d > jdn) break;
    best = d;
  }
  return must(Number.isFinite(best) ? best : null, `new moon before ${jdn}`);
}

const segCache = new Map<string, Month[]>();
/** The 12 or 13 months from month 11 of year y-1 up to (not including) month 11 of year y. */
function segment(y: number, tzHours: number): Month[] {
  const key = `${y}@${tzHours}`;
  const hit = segCache.get(key);
  if (hit) return hit;
  const a = month11Start(y - 1, tzHours), b = month11Start(y, tzHours);
  const starts: number[] = [];
  for (let t = must(A.SearchMoonPhase(0, midnightUtc(a, tzHours), 40), 'nm'); ; t = must(A.SearchMoonPhase(0, t.AddDays(1), 40), 'nm')) {
    const d = toJdn(t, tzHours);
    if (d >= b) break;
    if (d >= a) starts.push(d);
  }
  let leapIdx = -1;
  if (starts.length === 13) {
    for (let i = 1; i < 13; i++) {
      const s = starts[i]!, e = starts[i + 1] ?? b;
      if (sunSector(s, tzHours) === sunSector(e, tzHours)) { leapIdx = i; break; }
    }
  }
  const months: Month[] = [];
  let num = 11;
  starts.forEach((start, i) => {
    const leap = i === leapIdx;
    if (i > 0 && !leap) num = num === 12 ? 1 : num + 1;
    months.push({ start, month: num, year: num >= 11 ? y - 1 : y, leap });
  });
  segCache.set(key, months);
  return months;
}

function checkYear(y: number) {
  if (!Number.isInteger(y) || y < LUNAR_MIN_YEAR || y > LUNAR_MAX_YEAR)
    throw new RangeError(`year ${y} outside supported range ${LUNAR_MIN_YEAR}–${LUNAR_MAX_YEAR}`);
}

/** Civil day number → lunar date, for a calendar computed at meridian `tzHours` (7 = VN, 8 = CN). */
export function lunarFromJdn(jdn: number, tzHours: number): LunarDate {
  const { y } = ymdFromJdn(jdn);
  checkYear(y);
  const segYear = jdn < month11Start(y, tzHours) ? y : y + 1;
  const months = segment(segYear, tzHours);
  let m = months[0]!;
  for (const cand of months) if (cand.start <= jdn) m = cand;
  return { year: m.year, month: m.month, day: jdn - m.start + 1, leap: m.leap };
}

export const solarToLunar = (d: Ymd, tzHours: number) => lunarFromJdn(jdnFromYmd(d), tzHours);

/** Lunar date → civil day number. Throws if the month/leap/day combination does not exist. */
export function jdnFromLunar(l: LunarDate, tzHours: number): number {
  checkYear(l.year);
  const segYear = l.month >= 11 ? l.year + 1 : l.year;
  const months = segment(segYear, tzHours);
  const i = months.findIndex((m) => m.month === l.month && m.leap === l.leap && m.year === l.year);
  if (i < 0) throw new RangeError(`lunar month ${l.month}${l.leap ? ' (nhuận)' : ''}/${l.year} does not exist`);
  const start = months[i]!.start;
  const end = months[i + 1]?.start ?? month11Start(segYear, tzHours);
  if (!Number.isInteger(l.day) || l.day < 1 || start + l.day - 1 >= end)
    throw new RangeError(`lunar day ${l.day} does not exist in month ${l.month}/${l.year} (${end - start} days)`);
  return start + l.day - 1;
}

export const lunarToSolar = (l: LunarDate, tzHours: number): Ymd => ymdFromJdn(jdnFromLunar(l, tzHours));

/** Leap month number of lunar year y (0 if none). */
export function leapMonthOf(y: number, tzHours: number): number {
  for (const seg of [segment(y, tzHours), segment(y + 1, tzHours)])
    for (const m of seg) if (m.leap && m.year === y) return m.month;
  return 0;
}
