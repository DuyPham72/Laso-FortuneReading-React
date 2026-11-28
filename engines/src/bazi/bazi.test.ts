import { describe, expect, it } from 'vitest';
import * as A from 'astronomy-engine';
import fc from 'fast-check';
import lj from 'lunar-javascript';
import { normalizeBirth } from '../time/index.js';
import { bazi } from './index.js';
import { TEN_GODS, TEN_GODS_HAN, NAYIN, NAYIN_HAN } from './ganzhi.js';

const HANOI = { name: 'Hà Nội', lat: 21.025, lon: 105.841, country: 'VN' as const };
const toVi = (han: string) => TEN_GODS[TEN_GODS_HAN.indexOf(han as never)];

/** Birth in Hanoi at a UTC instant; assumes UTC+7, true for 1911–1942 and from Oct 1954. */
function birthAt(utcMs: number, gender: 'male' | 'female' = 'male') {
  const w = new Date(utcMs + 7 * 36e5);
  return normalizeBirth({
    date: { kind: 'solar', y: w.getUTCFullYear(), m: w.getUTCMonth() + 1, d: w.getUTCDate() },
    time: { h: w.getUTCHours(), mi: w.getUTCMinutes() }, gender, place: HANOI,
  });
}
/** lunar-javascript works in Beijing time: give it the same instant as a UTC+8 wall clock. */
function ljAt(utcMs: number) {
  const b = new Date(utcMs + 8 * 36e5);
  return lj.Solar.fromYmdHms(b.getUTCFullYear(), b.getUTCMonth() + 1, b.getUTCDate(), b.getUTCHours(), b.getUTCMinutes(), 0).getLunar();
}

describe('tables match lunar-javascript', () => {
  it('nạp âm order', () => {
    const jiaZi = lj.LunarUtil.JIA_ZI as string[];
    for (let i = 0; i < 60; i += 2) expect(lj.LunarUtil.NAYIN[jiaZi[i]!]).toBe(NAYIN_HAN[i / 2]);
    expect(NAYIN.length).toBe(30);
  });
});

describe('year/month pillars at the solar terms (±90 min around each of 12 jie, Hanoi births)', () => {
  const cases: number[] = [];
  for (const y of [1935, 1962, 1978, 1990, 2001, 2024])
    for (let k = 0; k < 12; k++) {
      const t = A.SearchSunLongitude((315 + 30 * k) % 360, new Date(Date.UTC(y, 0, 15)), 370)!.date.getTime();
      cases.push(t - 90 * 60e3, t + 90 * 60e3);
    }
  it(`${cases.length} cases`, () => {
    const bad: string[] = [];
    for (const t of cases) {
      const r = bazi(birthAt(t)), ec = ljAt(t).getEightChar();
      if (r.pillars.year.han !== ec.getYear() || r.pillars.month.han !== ec.getMonth())
        bad.push(`${new Date(t).toISOString()}: ours ${r.pillars.year.han} ${r.pillars.month.han}, lj ${ec.getYear()} ${ec.getMonth()}`);
    }
    expect(bad).toEqual([]);
  });

  it('example from Phase 0: 4/2/2024 15:46 Hanoi, 20 min after Lập Xuân → 甲辰 丙寅', () => {
    const r = bazi(normalizeBirth({ date: { kind: 'solar', y: 2024, m: 2, d: 4 }, time: { h: 15, mi: 46 }, gender: 'male', place: HANOI }));
    expect([r.pillars.year.han, r.pillars.month.han]).toEqual(['甲辰', '丙寅']);
  });
});

describe('full chart vs lunar-javascript (random Hanoi births 1955–2050 — Hanoi was UTC+8 before Oct 1954 — 00:00–21:59)', () => {
  it('pillars, nạp âm, hidden stems, ten gods, đại vận', () => {
    fc.assert(fc.property(
      fc.integer({ min: Date.UTC(1955, 0, 1), max: Date.UTC(2050, 0, 1) }), fc.constantFrom('male' as const, 'female' as const),
      (t0, gender) => {
        const t = t0 - ((((t0 + 7 * 36e5) % 864e5) + 864e5) % 864e5 >= 22 * 36e5 ? 3 * 36e5 : 0); // keep local hour ≤ 21
        const m = birthAt(t, gender), r = bazi(m);
        const ec = ljAt(t).getEightChar();
        const local = lj.Solar.fromYmdHms(m.civil.y, m.civil.m, m.civil.d, m.civil.h, m.civil.mi, 0).getLunar();
        expect([r.pillars.year.han, r.pillars.month.han, r.pillars.day.han, r.pillars.hour!.han])
          .toEqual([ec.getYear(), ec.getMonth(), local.getDayInGanZhi(), local.getTimeInGanZhi()]);
        expect(r.pillars.year.nayinHan).toBe(ec.getYearNaYin());
        expect(r.pillars.month.hidden.map((h) => h.han)).toEqual(ec.getMonthHideGan());
        expect(r.pillars.year.tenGod).toBe(toVi(ec.getYearShiShenGan()));
        expect(r.pillars.month.hidden.map((h) => h.tenGod)).toEqual(ec.getMonthShiShenZhi().map(toVi));
        const yun = ec.getYun(gender === 'male' ? 1 : 0, 2);
        expect(r.luck.forward).toBe(yun.isForward());
        // Compare the start offset in minutes: lj drops seconds and its term times differ ≤ 0.9 min from ours,
        // so a birth sitting on a 12-minute (1-day) or 360-minute (1-month) boundary may round either way.
        const mins = (y: number, mo: number, d: number) => y * 4320 + mo * 360 + d * 12;
        const ours = mins(r.luck.start.years, r.luck.start.months, r.luck.start.days);
        const theirs = mins(yun.getStartYear(), yun.getStartMonth(), yun.getStartDay()) + yun.getStartHour() / 2;
        expect(Math.abs(ours - theirs)).toBeLessThanOrEqual(14);
        expect(r.luck.periods.slice(0, 8).map((p) => p.han)).toEqual(yun.getDaYun(9).slice(1).map((d: { getGanZhi(): string }) => d.getGanZhi()));
      },
    ), { numRuns: 300 });
  });
});

describe('giờ Tý and unknown time', () => {
  it('23:30 belongs to the next day (default) — day and hour pillars use the next day', () => {
    const r = bazi(normalizeBirth({ date: { kind: 'solar', y: 2000, m: 1, d: 1 }, time: { h: 23, mi: 30 }, gender: 'male', place: HANOI }));
    // 1/1/2000 is Mậu Ngọ; 2/1/2000 is Kỷ Mùi; Tý hour on a Kỷ day is Giáp Tý.
    expect(r.pillars.day.name).toBe('Kỷ Mùi');
    expect(r.pillars.hour!.name).toBe('Giáp Tý');
  });
  it('unknown time gives three pillars', () => {
    const r = bazi(normalizeBirth({ date: { kind: 'solar', y: 2000, m: 1, d: 1 }, time: null, gender: 'female', place: HANOI }));
    expect(r.pillars.hour).toBeNull();
    expect(r.pillars.day.name).toBe('Mậu Ngọ');
    expect(r.method.at(-1)).toMatch(/3 trụ/);
  });
});

describe('analysis', () => {
  const r = bazi(normalizeBirth({ date: { kind: 'solar', y: 1990, m: 6, d: 15 }, time: { h: 9, mi: 30 }, gender: 'female', place: HANOI }), { forYear: 2026 });
  it('element counts are explicit and add up', () => {
    const total = Object.values(r.elements).reduce((a, b) => a + b, 0);
    expect(total).toBeGreaterThan(3);
    expect(Object.keys(r.elements)).toEqual(['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy']);
  });
  it('strength verdict follows the score', () => expect(r.strength.verdict).toBe(r.strength.score >= 0.5 ? 'vượng' : 'nhược'));
  it('lưu niên 2026 = Bính Ngọ', () => expect(r.annual?.name).toBe('Bính Ngọ'));
});
