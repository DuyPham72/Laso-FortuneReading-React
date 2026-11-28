import { describe, expect, it } from 'vitest';
import { wallToUtc } from './tz.js';
import { trueSolarOffsetMinutes } from './solar-time.js';

const w = (y: number, m: number, d: number, h: number, mi = 0) => Date.UTC(y, m - 1, d, h, mi);
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 16);

describe('Vietnam historical timezones (tzdb)', () => {
  it('Saigon 1970 was UTC+8, Hanoi 1970 UTC+7 (brief §7)', () => {
    expect(iso(wallToUtc(w(1970, 6, 1, 12), { kind: 'vn', region: 'south' }).utcMs)).toBe('1970-06-01T04:00');
    expect(iso(wallToUtc(w(1970, 6, 1, 12), { kind: 'vn', region: 'north' }).utcMs)).toBe('1970-06-01T05:00');
  });
  it('the south returned to UTC+7 on 1975-06-13', () => {
    expect(wallToUtc(w(1975, 6, 12, 12), { kind: 'vn', region: 'south' }).offsetMinutes).toBe(480);
    expect(wallToUtc(w(1975, 6, 13, 12), { kind: 'vn', region: 'south' }).offsetMinutes).toBe(420);
  });
  it('Japanese occupation 1945 was UTC+9 in both regions', () => {
    expect(wallToUtc(w(1945, 5, 1, 12), { kind: 'vn', region: 'north' }).offsetMinutes).toBe(540);
    expect(wallToUtc(w(1945, 5, 1, 12), { kind: 'vn', region: 'south' }).offsetMinutes).toBe(540);
  });
  it('Hanoi switched to UTC+7 in Oct 1954, Saigon only on 1955-07-01', () => {
    expect(wallToUtc(w(1955, 1, 1, 12), { kind: 'vn', region: 'north' }).offsetMinutes).toBe(420);
    expect(wallToUtc(w(1955, 1, 1, 12), { kind: 'vn', region: 'south' }).offsetMinutes).toBe(480);
  });
  it('flags the 1959-12-31 23:00 gap in the south', () => {
    const r = wallToUtc(w(1959, 12, 31, 23, 30), { kind: 'vn', region: 'south' });
    expect(r.warnings.map((x) => x.code)).toEqual(['tz.gap']);
  });
  it('flags the 1955-07-01 00:00–01:00 overlap in the south and picks the first occurrence', () => {
    const r = wallToUtc(w(1955, 7, 1, 0, 30), { kind: 'vn', region: 'south' });
    expect(r.warnings.map((x) => x.code)).toEqual(['tz.ambiguous']);
    expect(r.offsetMinutes).toBe(480);
  });
});

describe('IANA zones via Intl', () => {
  it('Tokyo is UTC+9', () => expect(wallToUtc(w(2000, 1, 1, 0), { kind: 'iana', zone: 'Asia/Tokyo' }).offsetMinutes).toBe(540));
  it('Paris DST gap 2021-03-28 02:30', () => {
    expect(wallToUtc(w(2021, 3, 28, 2, 30), { kind: 'iana', zone: 'Europe/Paris' }).warnings[0]?.code).toBe('tz.gap');
  });
  it('New York DST overlap 2021-11-07 01:30 picks EDT', () => {
    const r = wallToUtc(w(2021, 11, 7, 1, 30), { kind: 'iana', zone: 'America/New_York' });
    expect(r.warnings[0]?.code).toBe('tz.ambiguous');
    expect(r.offsetMinutes).toBe(-240);
  });
  it('fixed manual offset', () => expect(wallToUtc(w(2000, 1, 1, 0), { kind: 'fixed', offsetMinutes: 465 }).offsetMinutes).toBe(465));
});

describe('true solar time', () => {
  // Hanoi 105.85°E: mean-time offset 423.4 min; equation of time ≈ +16.4 min on 3 Nov, ≈ −14.2 min on 11 Feb.
  it.each([[2025, 11, 3, 16.4], [2025, 2, 11, -14.2]])('%i-%i-%i', (y, m, d, eot) => {
    const off = trueSolarOffsetMinutes(Date.UTC(y, m - 1, d, 5), 105.85, 21.03);
    expect(off).toBeCloseTo(423.4 + eot, 0);
  });
});
