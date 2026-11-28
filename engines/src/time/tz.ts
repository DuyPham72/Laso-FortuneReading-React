// Civil time → UTC. Vietnam uses embedded tzdb tables (north = backzone Asia/Hanoi, which browsers
// do not ship; south = Asia/Ho_Chi_Minh); everywhere else uses the platform's IANA data via Intl.
import type { Warning } from './warnings.js';

export type VnRegion = 'north' | 'south';

/** [UTC instant at which this offset ENDS (ms), offset minutes]. Last entry ends at +Infinity. */
type OffsetTable = ReadonlyArray<readonly [number, number]>;
const u = (y: number, m: number, d: number, h = 0, mi = 0, offMin = 0) => Date.UTC(y, m - 1, d, h, mi) - offMin * 60e3;

// tzdb `asia` file, Zone Asia/Ho_Chi_Minh (Paul Eggert, 2024-01-14 notes). Until-times are local wall time
// of the offset in force. LMT 7:06:30 before 1906-07-01; PLMT (Phù Liễn) 7:06:30 until 1911-05-01.
const SOUTH: OffsetTable = [
  [u(1911, 5, 1, 0, 0, 426.5), 426.5],
  [u(1942, 12, 31, 23, 0, 420), 420],
  [u(1945, 3, 14, 23, 0, 480), 480],
  [u(1945, 9, 2, 0, 0, 540), 540], // "1945 Sep 1 24:00"
  [u(1947, 4, 1, 0, 0, 420), 420],
  [u(1955, 7, 1, 1, 0, 480), 480],
  [u(1959, 12, 31, 23, 0, 420), 420],
  [u(1975, 6, 13, 0, 0, 480), 480],
  [Infinity, 420],
];
// tzdb `backzone`, Zone Asia/Hanoi: LMT 7:03:24 before 1906-07-01, then as the south until 1954.
// "Trần's book says the 1954-55 transition to 07:00 in Hanoi was in October 1954, with exact date
// and time unspecified" — tzdb uses 1954-10-01 00:00.
const NORTH: OffsetTable = [
  [u(1906, 7, 1, 0, 0, 423.4), 423.4],
  [u(1911, 5, 1, 0, 0, 426.5), 426.5],
  [u(1942, 12, 31, 23, 0, 420), 420],
  [u(1945, 3, 14, 23, 0, 480), 480],
  [u(1945, 9, 2, 0, 0, 540), 540],
  [u(1947, 4, 1, 0, 0, 420), 420],
  [u(1954, 10, 1, 0, 0, 480), 480],
  [Infinity, 420],
];

const tableOffset = (t: OffsetTable) => (utcMs: number) => t.find(([until]) => utcMs < until)![1];

const dtfCache = new Map<string, Intl.DateTimeFormat>();
function ianaOffset(zone: string) {
  let f = dtfCache.get(zone);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    dtfCache.set(zone, f);
  }
  const fmt = f;
  return (utcMs: number) => {
    const p = Object.fromEntries(fmt.formatToParts(new Date(utcMs)).map((x) => [x.type, x.value]));
    const asUtc = Date.UTC(+p.year!, +p.month! - 1, +p.day!, +p.hour!, +p.minute!, +p.second!);
    return Math.round((asUtc - Math.floor(utcMs / 1000) * 1000) / 60e3 * 10) / 10;
  };
}

export type ZoneSpec =
  | { kind: 'vn'; region: VnRegion }
  | { kind: 'iana'; zone: string }
  | { kind: 'fixed'; offsetMinutes: number };

export const zoneLabel = (z: ZoneSpec) =>
  z.kind === 'vn' ? (z.region === 'north' ? 'tzdb Asia/Hanoi (miền Bắc)' : 'tzdb Asia/Ho_Chi_Minh (miền Nam)')
    : z.kind === 'iana' ? `IANA ${z.zone}` : `UTC${z.offsetMinutes >= 0 ? '+' : '−'}${fmtHm(Math.abs(z.offsetMinutes))} (nhập tay)`;

const fmtHm = (min: number) => `${Math.floor(min / 60)}:${String(Math.round(min % 60)).padStart(2, '0')}`;

export function offsetFn(z: ZoneSpec): (utcMs: number) => number {
  if (z.kind === 'vn') return tableOffset(z.region === 'north' ? NORTH : SOUTH);
  if (z.kind === 'iana') return ianaOffset(z.zone);
  return () => z.offsetMinutes;
}

export interface Resolved { utcMs: number; offsetMinutes: number; warnings: Warning[] }

/** Wall-clock (as a fake-UTC ms value) → real UTC, handling gaps and overlaps of clock changes. */
export function wallToUtc(wallMs: number, z: ZoneSpec): Resolved {
  const off = offsetFn(z);
  const cands = [...new Set([off(wallMs - 14 * 36e5), off(wallMs), off(wallMs + 14 * 36e5)])];
  const valid = cands.filter((o) => off(wallMs - o * 60e3) === o);
  if (valid.length === 1) return { utcMs: wallMs - valid[0]! * 60e3, offsetMinutes: valid[0]!, warnings: [] };
  if (valid.length > 1) {
    const o = Math.max(...valid); // earlier instant = larger offset
    return { utcMs: wallMs - o * 60e3, offsetMinutes: o, warnings: [{ code: 'tz.ambiguous', message: `Giờ này xảy ra hai lần do đổi giờ (UTC${sign(valid)}). Đã chọn lần đầu (UTC+${fmtHm(o)}); hãy nhập độ lệch UTC nếu cần.` }] };
  }
  const before = off(wallMs - 14 * 36e5);
  return { utcMs: wallMs - before * 60e3, offsetMinutes: before, warnings: [{ code: 'tz.gap', message: `Giờ này không tồn tại do đồng hồ được chỉnh nhảy tới. Đã tính theo độ lệch trước khi đổi (UTC+${fmtHm(before)}).` }] };
}
const sign = (v: number[]) => v.map((o) => `+${fmtHm(o)}`).join(' / ');

/** Bến Hải river (17th parallel) ≈ 17.0°N; ±0.15° is treated as the border zone 1954–1975. */
export const DMZ_LAT = 17.0;
export const regionOfLat = (lat: number): VnRegion => (lat >= DMZ_LAT ? 'north' : 'south');
export const nearDmz = (lat: number) => Math.abs(lat - DMZ_LAT) < 0.15;
