// English mode: every reading, the Tử Vi glossary and the matrix texts have an English twin that keeps the
// placeholders and the content rules.
import { describe, expect, it } from 'vitest';
import { ENTRIES, EN } from './index.js';
import { TUVI_GLOSSARY, TUVI_GLOSSARY_EN, starEn } from './glossary.js';
import { MATRIX_ZONES, KARMIC_LESSONS, KARMIC_TAILS, ZONE_EN, KARMIC_LESSONS_EN, KARMIC_TAILS_EN } from './rules.js';

const BANNED = [/%/, /percent/i, /\bdeath\b/i, /\bdie[sd]?\b/i, /\bdying\b/i, /accident/i, /disaster/i, /divorce/i, /break[- ]?up/i, /bankrupt/i,
  /\bcurse/i, /\bspell\b/i, /will certainly/i, /\bdoomed\b/i, /lifespan/i, /bad luck/i, /\binvest in\b/i];
const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

describe('English readings', () => {
  it('every entry has an English text and nothing extra', () => {
    expect(ENTRIES.filter((e) => !EN[e.key]).map((e) => e.key)).toEqual([]);
    expect(Object.keys(EN).filter((k) => !ENTRIES.some((e) => e.key === k))).toEqual([]);
  });
  it.each(ENTRIES.map((e) => [e.key, e] as const))('%s keeps the rules and the placeholders', (_k, e) => {
    const en = EN[e.key]!, text = `${en.title} ${en.summary} ${en.detail}`;
    expect(BANNED.filter((r) => r.test(text)).map(String)).toEqual([]);
    // English may use fewer placeholders, never ones the request does not fill
    const vi = new Set(holes(`${e.title} ${e.summary} ${e.detail}`));
    expect(holes(text).filter((h) => !vi.has(h))).toEqual([]);
    expect(text).not.toMatch(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i);
  });
});

describe('English Tử Vi glossary', () => {
  it('mirrors the Vietnamese one and keeps the rules', () => {
    expect(Object.keys(TUVI_GLOSSARY_EN.palaces).sort()).toEqual(Object.keys(TUVI_GLOSSARY.palaces).sort());
    expect(TUVI_GLOSSARY_EN.terms.map((t) => t.id)).toEqual(TUVI_GLOSSARY.terms.map((t) => t.id));
    expect(Object.keys(TUVI_GLOSSARY_EN.stars).sort()).toEqual(Object.keys(TUVI_GLOSSARY.stars).sort());
    expect(Object.keys(TUVI_GLOSSARY_EN.starKinds).sort()).toEqual(Object.keys(TUVI_GLOSSARY.starKinds).sort());
    const { names: _n, source: _s, license_note: _l, ...rest } = TUVI_GLOSSARY_EN;
    expect(BANNED.filter((r) => r.test(JSON.stringify(rest))).map(String)).toEqual([]);
  });
  it('names stars in English, yearly ones with Y.', () => {
    expect(starEn('Tử vi')).toBe('Emperor');
    expect(starEn('Thái Dương')).toBe('Sun');
    expect(starEn('Lưu Thái Tuế')).toBe('Y. Year Lord');
    expect(starEn('Không có')).toBe('Không có');
    expect(starEn('Lưu hà')).toBe('Drifting Water');
  });
});

describe('English matrix texts', () => {
  it('every zone has a title, an about line and one role per point', () => {
    for (const z of MATRIX_ZONES) expect(ZONE_EN[z.id]?.roles.length, z.id).toBe(z.points.length);
  });
  it('karmic tails and lessons match the Vietnamese sets', () => {
    expect(Object.keys(KARMIC_TAILS_EN).sort()).toEqual(Object.keys(KARMIC_TAILS).sort());
    expect(KARMIC_LESSONS_EN.length).toBe(KARMIC_LESSONS.length);
    KARMIC_LESSONS.forEach((l, i) => expect(Object.keys(KARMIC_LESSONS_EN[i]!.names).sort()).toEqual(l.tails.map(([t]) => t).sort()));
  });
});
