// Which lunar calendar (meridian) applies to a birth: Vietnam computed its calendar on UTC+8 until 1968,
// and the South kept UTC+8 until 1975.
import { jdnFromYmd } from './jdn.js';
import type { VnRegion } from './tz.js';
import type { Warning } from './warnings.js';

export type LunarCalendarChoice = 'auto' | 'vn-utc7' | 'vn-utc8' | 'cn';
export type LunarCalendarUsed = Exclude<LunarCalendarChoice, 'auto'>;

const NORTH_SWITCH = jdnFromYmd({ y: 1968, m: 1, d: 1 }); // HND tables: Dec 1967 on UTC+8, Jan 1968 on UTC+7
const SOUTH_SWITCH = jdnFromYmd({ y: 1975, m: 6, d: 13 }); // assumed to follow the clock change; no printed source yet
const SOUTH_1975 = jdnFromYmd({ y: 1975, m: 1, d: 1 });
const SOUTH_1976 = jdnFromYmd({ y: 1976, m: 1, d: 1 });

export const meridianOf = (c: LunarCalendarUsed) => (c === 'vn-utc7' ? 7 : 8);

/** `region` is the Vietnamese region of the birthplace, or undefined for births outside Vietnam. */
export function pickCalendar(choice: LunarCalendarChoice, jdn: number, region: VnRegion | undefined): { used: LunarCalendarUsed; warnings: Warning[] } {
  if (choice !== 'auto') return { used: choice, warnings: [] };
  const warnings: Warning[] = [];
  let used: LunarCalendarUsed;
  if (region === 'south') {
    used = jdn < SOUTH_SWITCH ? 'vn-utc8' : 'vn-utc7';
    if (jdn >= SOUTH_1975 && jdn < SOUTH_1976)
      warnings.push({ code: 'lunar.south1975', message: 'Năm 1975 miền Nam chuyển từ âm lịch theo UTC+8 sang UTC+7; ngày chuyển chính xác chưa có nguồn. Nếu ngày âm trong giấy tờ gia đình khác, hãy chọn lịch trong Tuỳ chọn nâng cao.' });
  } else {
    used = jdn < NORTH_SWITCH ? 'vn-utc8' : 'vn-utc7';
  }
  return { used, warnings };
}

export const calendarLabel: Record<LunarCalendarUsed, string> = {
  'vn-utc7': 'Âm lịch Việt Nam (kinh tuyến 105°Đ, UTC+7)',
  'vn-utc8': 'Âm lịch Việt Nam trước 1968 / miền Nam trước 1975 (UTC+8)',
  cn: 'Âm lịch Trung Quốc (UTC+8)',
};
