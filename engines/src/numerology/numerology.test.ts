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
  it('Soul Urge (Y vowel): U3+Y7+E5 = 15→6, A1, A1 → 8', () => expect(r.soulUrge.value).toBe(8));
  it('Soul Urge (Y consonant): U3+E5 = 8, 1, 1 → 10 → 1', () => {
    expect(numerology({ ...base, options: { y: 'consonant' } }).soulUrge.value).toBe(1);
  });
  it('Personality: N5+G7+N5 = 17→8, V4+N5 = 9, N5 → 22 (master)', () => expect(r.personality).toMatchObject({ value: 22, master: true }));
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
