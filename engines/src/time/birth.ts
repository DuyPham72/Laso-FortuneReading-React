// Normalise raw form / URL input into one BirthMoment shared by every engine.
import { z } from 'zod';
import { jdnFromYmd, ymdFromJdn, isValidYmd } from './jdn.js';
import { lunarFromJdn, jdnFromLunar, LUNAR_MIN_YEAR, LUNAR_MAX_YEAR, type LunarDate } from './lunar.js';
import { pickCalendar, meridianOf, calendarLabel, type LunarCalendarUsed } from './calendar.js';
import { wallToUtc, regionOfLat, nearDmz, zoneLabel, type ZoneSpec, type VnRegion } from './tz.js';
import { trueSolarOffsetMinutes } from './solar-time.js';
import type { Warning } from './warnings.js';

const year = z.number().int().min(LUNAR_MIN_YEAR).max(LUNAR_MAX_YEAR);
export const BirthInput = z.object({
  date: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('solar'), y: year, m: z.number().int().min(1).max(12), d: z.number().int().min(1).max(31) }),
    z.object({ kind: z.literal('lunar'), y: year, m: z.number().int().min(1).max(12), d: z.number().int().min(1).max(30), leap: z.boolean() }),
  ]),
  time: z.object({ h: z.number().int().min(0).max(23), mi: z.number().int().min(0).max(59) }).nullable(),
  gender: z.enum(['male', 'female']),
  name: z.string().max(200).optional(),
  place: z.object({
    name: z.string().max(200),
    lat: z.number().min(-90).max(90),
    lon: z.number().min(-180).max(180),
    country: z.enum(['VN', 'other']),
    zone: z.string().max(64).optional(), // IANA zone for places outside Vietnam
  }),
  options: z.object({
    /** Manual UTC offset in minutes; overrides the timezone lookup. */
    utcOffsetMinutes: z.number().min(-720).max(840).optional(),
    /** Force the Vietnamese region (north/south) for the 1954–1975 timezone and calendar rules. */
    vnRegion: z.enum(['north', 'south']).optional(),
    lunarCalendar: z.enum(['auto', 'vn-utc7', 'vn-utc8', 'cn']).default('auto'),
    /** Use true solar time for the chart day/hour (Bát Tự, Tử Vi). Off by default. */
    trueSolarTime: z.boolean().default(false),
    /** 23:00–23:59 belongs to the next day (giờ Tý đầu ngày) — common Vietnamese practice. */
    lateZiNextDay: z.boolean().default(true),
  }).default({ lunarCalendar: 'auto', trueSolarTime: false, lateZiNextDay: true }),
});
export type BirthInput = z.input<typeof BirthInput>;

export interface WallTime { y: number; m: number; d: number; h: number; mi: number }

export interface BirthMoment {
  input: z.output<typeof BirthInput>;
  timeKnown: boolean;
  /** Civil (clock) time at the birthplace. With unknown time, h/mi are 12:00 placeholders. */
  civil: WallTime;
  /** UTC instant (ISO). With unknown time: local noon. */
  utc: string;
  utcOffsetMinutes: number;
  zone: string;
  vnRegion?: VnRegion;
  /** Local apparent solar time (always computed when the time is known). */
  trueSolar?: WallTime;
  /** The clock used for the chart day and hour (civil or true solar, after the giờ Tý rule). */
  chart: { jdn: number; ymd: { y: number; m: number; d: number }; hourBranch: number | null; clock: 'civil' | 'trueSolar' };
  lunar: LunarDate & { calendar: LunarCalendarUsed; calendarLabel: string };
  warnings: Warning[];
}

const wallMs = (w: WallTime) => Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi);
const fromMs = (ms: number): WallTime => {
  const d = new Date(ms);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() };
};
/** Earthly branch index of the hour: 0 = Tý (23:00–00:59), 1 = Sửu, … 11 = Hợi. */
export const hourBranch = (h: number) => Math.floor(((h + 1) % 24) / 2);

export class BirthInputError extends Error {}

export function normalizeBirth(raw: unknown): BirthMoment {
  const parsed = BirthInput.safeParse(raw);
  if (!parsed.success) throw new BirthInputError(parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '));
  const input = parsed.data;
  const { place, options } = input;
  const warnings: Warning[] = [];
  const vnRegion = place.country === 'VN' ? (options.vnRegion ?? regionOfLat(place.lat)) : undefined;

  // 1. Civil date (convert a lunar input using the calendar that applied at the time).
  let civilJdn: number;
  if (input.date.kind === 'solar') {
    const ymd = { y: input.date.y, m: input.date.m, d: input.date.d };
    if (!isValidYmd(ymd)) throw new BirthInputError(`date: ${ymd.d}/${ymd.m}/${ymd.y} does not exist`);
    civilJdn = jdnFromYmd(ymd);
  } else {
    const l = { year: input.date.y, month: input.date.m, day: input.date.d, leap: input.date.leap };
    // The calendar choice depends on the date, which we are computing: use the approximate solar date.
    const approx = jdnFromYmd({ y: l.year, m: Math.min(12, l.month + 1), d: 1 });
    const { used } = pickCalendar(options.lunarCalendar, approx, vnRegion);
    try { civilJdn = jdnFromLunar(l, meridianOf(used)); } catch (e) { throw new BirthInputError(`date: ${(e as Error).message}`); }
  }
  const civilYmd = ymdFromJdn(civilJdn);
  const timeKnown = input.time !== null;
  const civil: WallTime = { ...civilYmd, h: input.time?.h ?? 12, mi: input.time?.mi ?? 0 };
  if (!timeKnown) warnings.push({ code: 'time.unknown', message: 'Không rõ giờ sinh: bản đồ sao bỏ cung nhà và Ascendant, Bát Tự chỉ có 3 trụ, Tử Vi cần chọn giờ.' });

  // 2. Timezone → UTC.
  let zone: ZoneSpec;
  if (options.utcOffsetMinutes !== undefined) zone = { kind: 'fixed', offsetMinutes: options.utcOffsetMinutes };
  else if (place.country === 'VN') zone = { kind: 'vn', region: vnRegion! };
  else if (place.zone) zone = { kind: 'iana', zone: place.zone };
  else throw new BirthInputError('place: a timezone or a manual UTC offset is required outside Vietnam');
  const res = wallToUtc(wallMs(civil), zone);
  warnings.push(...res.warnings);
  if (place.country === 'VN' && zone.kind === 'vn') {
    const y = civil.y;
    if (y >= 1945 && y <= 1975)
      warnings.push({ code: 'tz.vnHistory', message: `Giờ ở Việt Nam 1945–1975 thay đổi theo vùng và thời kỳ. Đang dùng ${zoneLabel(zone)}: UTC+${res.offsetMinutes / 60}. Nếu giờ trên giấy khai sinh theo múi khác, hãy nhập độ lệch UTC.` });
    if (y >= 1954 && y <= 1975 && nearDmz(place.lat) && !options.vnRegion)
      warnings.push({ code: 'tz.dmz', message: 'Nơi sinh gần vĩ tuyến 17 (giới tuyến 1954–1975): hãy chọn miền Bắc hay miền Nam trong Tuỳ chọn nâng cao.' });
    if (vnRegion === 'north' && y === 1954 && civil.m >= 9 && civil.m <= 11)
      warnings.push({ code: 'tz.hanoi1954', message: 'Miền Bắc chuyển từ UTC+8 sang UTC+7 vào tháng 10/1954, ngày chính xác không rõ.' });
  }

  // 3. True solar time and the chart clock.
  const trueSolar = timeKnown ? fromMs(res.utcMs + trueSolarOffsetMinutes(res.utcMs, place.lon, place.lat) * 60e3) : undefined;
  const useTrue = options.trueSolarTime && trueSolar !== undefined;
  const clock = useTrue ? trueSolar! : civil;
  let chartJdn = jdnFromYmd(clock);
  if (timeKnown && clock.h === 23 && options.lateZiNextDay) chartJdn += 1;

  // 4. Lunar date of the chart day.
  const cal = pickCalendar(options.lunarCalendar, chartJdn, vnRegion);
  warnings.push(...cal.warnings);
  const lunar = lunarFromJdn(chartJdn, meridianOf(cal.used));

  return {
    input,
    timeKnown,
    civil,
    utc: new Date(res.utcMs).toISOString(),
    utcOffsetMinutes: res.offsetMinutes,
    zone: zoneLabel(zone),
    ...(vnRegion ? { vnRegion } : {}),
    ...(trueSolar ? { trueSolar } : {}),
    chart: { jdn: chartJdn, ymd: ymdFromJdn(chartJdn), hourBranch: timeKnown ? hourBranch(clock.h) : null, clock: useTrue ? 'trueSolar' : 'civil' },
    lunar: { ...lunar, calendar: cal.used, calendarLabel: calendarLabel[cal.used] },
    warnings,
  };
}
