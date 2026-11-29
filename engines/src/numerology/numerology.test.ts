import { describe, expect, it } from 'vitest';
import { numerology, normalizeName, letterValue } from './index.js';

// Golden values below are worked by hand (letter values: A1 B2 … I9, J1 … R9, S1 … Z8).
const base = { fullName: 'Nguyễn Văn An', birth: { y: 1998, m: 3, d: 21 }, forYear: 2026, forMonth: 11 };

describe('name handling', () => {
  it('strips Vietnamese diacritics and đ', () => {
    expect(normalizeName('Đặng Thị Thuỷ  Tiên')).toBe('DANG THI THUY TIEN');
    expect(normalizeName('Nguyễn Văn An')).toBe('NGUYEN VAN AN');
  });
  it('letter values', () => expect('AJSIRZ'.split('').map(letterValue)).toEqual([1, 1, 1, 9, 9, 8]));
});

describe('Nguyễn Văn An, 21/03/1998', () => {
  const r = numerology(base);
  it('Life Path, sum all digits: 2+1+0+3+1+9+9+8 = 33 (master)', () => {
    expect(r.lifePath).toMatchObject({ value: 33, master: true });
    expect(r.lifePath.steps).toBe('2+1+0+3+1+9+9+8 = 33');
  });
  it('Life Path, reduce parts: 3 + 3 + 9 = 15 → 6', () => {
    expect(numerology({ ...base, options: { lifePath: 'reduce-parts' } }).lifePath.value).toBe(6);
  });
  it('Expression: NGUYEN 32→5, VAN 10→1, AN 6 → 12 → 3', () => expect(r.expression.value).toBe(3));
  it('Soul Urge (default, Vietnamese: Y is a vowel): U3+Y7+E5 = 15→6, A1, A1 → 8', () => expect(r.soulUrge.value).toBe(8));
  it('Soul Urge (Y auto: NGUYEN has U, E, so Y is a consonant): 8, 1, 1 → 10 → 1', () => {
    expect(numerology({ ...base, options: { y: 'auto' } }).soulUrge.value).toBe(1);
  });
  it('Soul Urge (Y consonant): U3+E5 = 8, 1, 1 → 10 → 1', () => {
    expect(numerology({ ...base, options: { y: 'consonant' } }).soulUrge.value).toBe(1);
  });
  it('Personality (Y auto): N5+G7+Y7+N5 = 24→6, V4+N5 = 9, N5 → 20 → 2', () => {
    expect(numerology({ ...base, options: { y: 'auto' } }).personality.value).toBe(2);
  });
  it('Personality (default, Y vowel): N5+G7+N5 = 17→8, V4+N5 = 9, N5 → 22 (master)', () => {
    expect(r.personality).toMatchObject({ value: 22, master: true });
  });
  it('Birthday 21 → 3; Maturity 33 + 3 = 36 → 9', () => {
    expect(r.birthday.value).toBe(3);
    expect(r.maturity.value).toBe(9);
  });
  it('Personal year 2026: 3 + 3 + (2026→10→1) = 7; November: 7 + 11 = 18 → 9', () => {
    expect(r.personalYear.value).toBe(7);
    expect(r.personalMonth?.value).toBe(9);
  });
  it('birth chart and arrows', () => {
    expect(r.chart).toEqual({ 1: 2, 2: 1, 3: 1, 4: 0, 5: 0, 6: 0, 7: 0, 8: 1, 9: 2 });
    expect(r.arrows).toEqual(['full:1-2-3', 'empty:4-5-6']);
  });
});

describe('Thái độ is reduced to 1–9', () => {
  it('29/4 → 33 → 6, not a master number', () => {
    const r = numerology({ ...base, birth: { y: 1990, m: 4, d: 29 } });
    expect(r.attitude).toMatchObject({ value: 6, master: false, display: '6' });
  });
});

describe('master numbers', () => {
  it('day 29 → 11 kept, or 2 when masters are off', () => {
    const b = { ...base, birth: { y: 1990, m: 1, d: 29 } };
    expect(numerology(b).birthday).toMatchObject({ value: 11, master: true });
    expect(numerology({ ...b, options: { keepMasters: false } }).birthday.value).toBe(2);
  });
});

describe('input validation', () => {
  it('rejects names without letters', () => expect(() => numerology({ ...base, fullName: '123' })).toThrow(/no letters/));
  it('rejects month 13', () => expect(() => numerology({ ...base, birth: { y: 1990, m: 13, d: 1 } })).toThrow());
});

// The project's reference worksheet (three worked examples), every number as written there.
describe('reference worksheet', () => {
  const ws = (fullName: string, d: number, m: number, y: number) => numerology({ fullName, birth: { y, m, d }, forYear: 2026 });
  const show = (r: ReturnType<typeof numerology>) =>
    Object.fromEntries((['lifePath', 'expression', 'personality', 'soulUrge', 'attitude', 'birthday', 'maturity'] as const).map((k) => [k, r[k].display]));

  it('Bùi Gia Khánh, 06/04/2006', () => {
    const r = ws('Bùi Gia Khánh', 6, 4, 2006);
    expect(show(r)).toEqual({ lifePath: '9', expression: '19/1', personality: '14/5', soulUrge: '5', attitude: '1', birthday: '6', maturity: '1' });
    expect(r.karmicDebts).toEqual([{ number: 'expression', debt: 19 }, { number: 'personality', debt: 14 }]);
  });
  it('Khưu Quế Trân, 08/09/2006', () => {
    const r = ws('Khưu Quế Trân', 8, 9, 2006);
    expect(show(r)).toEqual({ lifePath: '7', expression: '22/4', personality: '16/7', soulUrge: '6', attitude: '8', birthday: '8', maturity: '11/2' });
    expect(r.karmicDebts).toEqual([{ number: 'personality', debt: 16 }]);
  });
  it('Lý Xuân An, 01/06/2006', () => {
    const r = ws('Lý Xuân An', 1, 6, 2006);
    expect(show(r)).toEqual({ lifePath: '6', expression: '13/4', personality: '1', soulUrge: '3', attitude: '7', birthday: '1', maturity: '1' });
    expect(r.karmicDebts).toEqual([{ number: 'expression', debt: 13 }]);
  });
  it('a name part that sums to 11 is reduced to 2 (XUAN consonants: X6+N5 = 11 → 2)', () => {
    expect(ws('Lý Xuân An', 1, 6, 2006).personality.steps).toContain('XUAN: X6+N5 = 11 → 2');
  });
});

// The worked example in Thần-số-học.pdf, which treats Y in NGUYỄN as a consonant (the 'auto' option).
describe('Thần-số-học.pdf: NGUYỄN ANH MINH, 15/06/1990 (Y auto)', () => {
  const r = numerology({ fullName: 'Nguyễn Anh Minh', birth: { y: 1990, m: 6, d: 15 }, forYear: 2026, options: { y: 'auto' } });
  it('Life Path 1+5+0+6+1+9+9+0 = 31 → 4', () => expect(r.lifePath.value).toBe(4));
  it('Expression 32 + 14 + 26 → 9', () => expect(r.expression.value).toBe(9));
  it('Soul Urge U+E+A+I = 18 → 9 (Y in NGUYEN is a consonant)', () => expect(r.soulUrge.value).toBe(9));
  it('Personality N+G+Y+N+N+H+M+N+H = 54 → 9', () => expect(r.personality.value).toBe(9));
  it('Maturity 4 + 9 = 13 → 4, written plain (karmic debt is read on the core numbers only)', () => {
    expect(r.maturity).toMatchObject({ value: 4, display: '4', karmicDebt: null });
  });
  it('Personal Year 2026: 6 + 6 + 1 = 13 → 4', () => expect(r.personalYear.value).toBe(4));
});

// Default rule (Vietnamese vowels a ă â e ê i o ô ơ u ư y: Y is always a vowel).
describe('Y is a vowel by default, as in Vietnamese', () => {
  const r = numerology({ fullName: 'Nguyễn Anh Minh', birth: { y: 1990, m: 6, d: 15 }, forYear: 2026 });
  it('Soul Urge NGUYEN U3+Y7+E5 = 15→6, ANH 1, MINH 9 → 16 → 7', () => expect(r.soulUrge.value).toBe(7));
  it('Personality NGUYEN N5+G7+N5 = 17→8, ANH 13→4, MINH 17→8 → 20 → 2', () => expect(r.personality.value).toBe(2));
  it('Trần Minh Duy: DUY counts U and Y as vowels', () => {
    const d = numerology({ fullName: 'Trần Minh Duy', birth: { y: 2000, m: 1, d: 1 }, forYear: 2026 });
    expect(d.soulUrge.steps).toContain('DUY: U3+Y7 = 10 → 1');
    expect(d.personality.steps).toContain('DUY: D4 = 4');
  });
});

describe('pinnacles, challenges, name chart and name numbers (worked by hand: Nguyễn Văn An, 21/3/1998)', () => {
  // Month 3, day 21 → 3, year 1998 → 27 → 9. Life path 2+1+0+3+1+9+9+8 = 33/6, so the first pinnacle ends at 36 − 6 = 30.
  const r = numerology({ fullName: 'Nguyễn Văn An', birth: { y: 1998, m: 3, d: 21 }, forYear: 2026 });
  it('pinnacles: 3+3 = 6, 3+9 = 12 → 3, 6+3 = 9, 3+9 = 12 → 3; spans 0–30, 31–39, 40–48, 49+', () => {
    expect(r.pinnacles.map((p) => p.value)).toEqual([6, 3, 9, 3]);
    expect(r.pinnacles.map((p) => [p.from, p.to])).toEqual([[0, 30], [31, 39], [40, 48], [49, null]]);
  });
  it('challenges: |3−3| = 0, |3−9| = 6, |0−6| = 6, |3−9| = 6', () => {
    expect(r.challenges.map((c) => c.value)).toEqual([0, 6, 6, 6]);
  });
  it('name chart: NGUYEN VAN AN → 1×2, 3×1, 4×1, 5×5, 7×2; combined chart adds the birth digits', () => {
    expect(r.nameChart).toEqual({ 1: 2, 2: 0, 3: 1, 4: 1, 5: 5, 6: 0, 7: 2, 8: 0, 9: 0 });
    for (let i = 1; i <= 9; i++) expect(r.combinedChart[i]).toBe(r.chart[i]! + r.nameChart[i]!);
  });
  it('karmic lessons 2, 6, 8, 9; hidden passion 5; balance N5+V4+A1 = 10 → 1', () => {
    expect(r.karmicLessons).toEqual([2, 6, 8, 9]);
    expect(r.hiddenPassion).toEqual([5]);
    expect(r.balance.value).toBe(1);
  });
  it('bridges: |Đường đời 6 − Sứ mệnh 3| = 3, |Linh hồn 8 − Nhân cách 22→4| = 4', () => {
    expect(r.bridges).toEqual({ lifeExpression: 3, soulPersonality: 4 });
  });
});
