import { describe, expect, it } from 'vitest';
import { normalizeBirth, hourBranch, BirthInputError, type BirthInput } from './birth.js';
import { searchPlaces } from './places.js';

const HANOI = { name: 'Hà Nội', lat: 21.025, lon: 105.841, country: 'VN' as const };
const SAIGON = { name: 'Hồ Chí Minh', lat: 10.823, lon: 106.63, country: 'VN' as const };
const base = (over: Partial<BirthInput> = {}): BirthInput => ({
  date: { kind: 'solar', y: 1990, m: 6, d: 15 }, time: { h: 9, mi: 30 }, gender: 'female', place: HANOI, ...over,
});

describe('normalizeBirth', () => {
  it('Hanoi 1990: UTC+7, VN calendar', () => {
    const b = normalizeBirth(base());
    expect(b.utc).toBe('1990-06-15T02:30:00.000Z');
    expect(b.vnRegion).toBe('north');
    expect(b.lunar.calendar).toBe('vn-utc7');
    expect(b.chart.hourBranch).toBe(5); // 09:30 = giờ Tỵ (09:00–10:59)
    expect(b.warnings).toEqual([]);
  });

  it('Saigon 1970 uses UTC+8 clock and the UTC+8 calendar, with a history warning', () => {
    const b = normalizeBirth(base({ date: { kind: 'solar', y: 1970, m: 6, d: 1 }, time: { h: 12, mi: 0 }, place: SAIGON }));
    expect(b.utc).toBe('1970-06-01T04:00:00.000Z');
    expect(b.lunar.calendar).toBe('vn-utc8');
    expect(b.warnings.map((w) => w.code)).toContain('tz.vnHistory');
  });

  it('giờ Tý: 23:30 on 16/2/2007 counts as Tết 2007 by default, not with the option off', () => {
    const night = base({ date: { kind: 'solar', y: 2007, m: 2, d: 16 }, time: { h: 23, mi: 30 } });
    const a = normalizeBirth(night);
    expect(a.lunar).toMatchObject({ year: 2007, month: 1, day: 1, leap: false });
    expect(a.chart.hourBranch).toBe(0);
    const b = normalizeBirth({ ...night, options: { lateZiNextDay: false } });
    expect(b.lunar).toMatchObject({ year: 2006, month: 12 });
  });

  it('lunar input converts with the calendar of the place and year (Tết Mậu Thân 1968)', () => {
    const lunar1968 = { kind: 'lunar' as const, y: 1968, m: 1, d: 1, leap: false };
    expect(normalizeBirth(base({ date: lunar1968, place: HANOI })).civil).toMatchObject({ y: 1968, m: 1, d: 29 });
    expect(normalizeBirth(base({ date: lunar1968, place: SAIGON })).civil).toMatchObject({ y: 1968, m: 1, d: 30 });
  });

  it('unknown time: no hour branch, a warning, noon placeholder', () => {
    const b = normalizeBirth(base({ time: null }));
    expect(b.chart.hourBranch).toBeNull();
    expect(b.timeKnown).toBe(false);
    expect(b.trueSolar).toBeUndefined();
    expect(b.warnings.map((w) => w.code)).toContain('time.unknown');
  });

  it('true solar time option moves the chart clock (Hanoi ≈ +20 min on 3 Nov)', () => {
    const b = normalizeBirth(base({ date: { kind: 'solar', y: 2025, m: 11, d: 3 }, time: { h: 10, mi: 50 }, options: { trueSolarTime: true } }));
    expect(b.chart.clock).toBe('trueSolar');
    expect(b.trueSolar).toMatchObject({ h: 11, mi: 9 }); // 10:50 + 3.4 (longitude) + 16.4 (EoT) = 11:09.8
    expect(b.chart.hourBranch).toBe(6); // 11:09 = giờ Ngọ (civil 10:50 would be Tỵ)
  });

  it('border zone 1954–1975 asks the user to choose a region', () => {
    const b = normalizeBirth(base({ date: { kind: 'solar', y: 1965, m: 3, d: 1 }, place: { name: 'Vĩnh Linh', lat: 17.068, lon: 107.005, country: 'VN' } }));
    expect(b.warnings.map((w) => w.code)).toContain('tz.dmz');
  });

  it('places outside Vietnam use the IANA zone; VN calendar still by default', () => {
    const b = normalizeBirth(base({ place: { name: 'Paris', lat: 48.853, lon: 2.349, country: 'other', zone: 'Europe/Paris' } }));
    expect(b.utcOffsetMinutes).toBe(120);
    expect(b.lunar.calendar).toBe('vn-utc7');
  });

  it('rejects bad input at the trust boundary', () => {
    expect(() => normalizeBirth(base({ date: { kind: 'solar', y: 2001, m: 2, d: 29 } }))).toThrow(BirthInputError);
    expect(() => normalizeBirth({ ...base(), date: { kind: 'solar', y: 1990, m: 13, d: 1 } })).toThrow(BirthInputError);
    expect(() => normalizeBirth(base({ date: { kind: 'lunar', y: 2007, m: 3, d: 1, leap: true } }))).toThrow(/does not exist/);
    expect(() => normalizeBirth(base({ place: { name: 'X', lat: 0, lon: 0, country: 'other' } }))).toThrow(/timezone/);
    expect(() => normalizeBirth('not an object')).toThrow(BirthInputError);
  });
});

describe('hourBranch', () => {
  it.each([[23, 0], [0, 0], [1, 1], [11, 6], [12, 6], [13, 7], [22, 11]])('%i:00 → %i', (h, b) => expect(hourBranch(h)).toBe(b));
});

describe('searchPlaces', () => {
  it('accent-insensitive, old names and aliases', async () => {
    expect((await searchPlaces('sai gon'))[0]?.name).toBe('Hồ Chí Minh');
    expect((await searchPlaces('Hà Tây'))[0]?.label).toBe('Tỉnh/thành (tên cũ)');
    expect((await searchPlaces('ha noi'))[0]?.name).toBe('Hà Nội');
  });
  it('world cities carry an IANA zone', async () => {
    expect((await searchPlaces('paris'))[0]).toMatchObject({ country: 'other', zone: 'Europe/Paris' });
  });
});
