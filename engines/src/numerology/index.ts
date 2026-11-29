// Thần số học — Pythagorean system (A=1 … I=9, J=1 …). Every number carries its addition steps.
// Method as in the project's reference worksheet:
// - name numbers: add each part of the name, reduce each part to one digit, add the parts, then reduce
//   (11/22/33 kept only at the end);
// - a number is written "compound/reduced" when it is a master number (22/4) or passes through a
//   karmic debt number 13, 14, 16 or 19 (19/1);
// - Thái độ = day + month, reduced to 1–9; Trưởng thành = Đường đời + Sứ mệnh, each taken as one digit.
import { z } from 'zod';

export const NumerologyInput = z.object({
  fullName: z.string().trim().min(1).max(200),
  birth: z.object({ y: z.number().int().min(1800).max(2300), m: z.number().int().min(1).max(12), d: z.number().int().min(1).max(31) }),
  /** Year for Năm cá nhân / Tháng cá nhân. */
  forYear: z.number().int().min(1800).max(2300),
  forMonth: z.number().int().min(1).max(12).optional(),
  options: z.object({
    /** 'sum-all': add every digit of dd/mm/yyyy (common in Vietnamese books). 'reduce-parts': reduce day, month, year first. */
    lifePath: z.enum(['sum-all', 'reduce-parts']).default('sum-all'),
    /** 'vowel' (default): Y is always a vowel, as in Vietnamese (a ă â e ê i o ô ơ u ư y), so DUY, NGUYỄN, THÙY
     *  count it with the vowels. 'auto': English-style, a vowel only when its name part has no other vowel
     *  (the Thần-số-học.pdf worked example). 'consonant': always a consonant. */
    y: z.enum(['auto', 'vowel', 'consonant']).default('vowel'),
    keepMasters: z.boolean().default(true),
  }).default({ lifePath: 'sum-all', y: 'vowel', keepMasters: true }),
});
export type NumerologyInput = z.input<typeof NumerologyInput>;

export const NumberResult = z.object({
  value: z.number().int(),
  master: z.boolean(),
  /** The total before the final reduction (e.g. 19 for Sứ mệnh 19/1). */
  compound: z.number().int(),
  /** The karmic debt number (13, 14, 16, 19) this number passes through, if any. */
  karmicDebt: z.number().int().nullable(),
  /** How the number is written: "19/1", "22/4", or just "6". */
  display: z.string(),
  steps: z.string(),
});
export type NumberResult = z.infer<typeof NumberResult>;

export const KARMIC_DEBT = [13, 14, 16, 19] as const;
export const NUMBER_KEYS = ['lifePath', 'expression', 'personality', 'soulUrge', 'attitude', 'birthday', 'maturity'] as const;

export const NumerologyResult = z.object({
  system: z.literal('pythagorean'),
  normalizedName: z.string(),
  /** Số Chủ đạo / Đường đời. */
  lifePath: NumberResult,
  /** Số Sứ mệnh: every letter of the full birth name. */
  expression: NumberResult,
  /** Số Linh hồn (Động lực linh hồn): vowels. */
  soulUrge: NumberResult,
  /** Số Nhân cách: consonants. */
  personality: NumberResult,
  /** Số Thái độ: day + month. */
  attitude: NumberResult,
  /** Số Ngày sinh (điểm mạnh ngày sinh). */
  birthday: NumberResult,
  /** Số Trưởng thành: Đường đời + Sứ mệnh. */
  maturity: NumberResult,
  personalYear: NumberResult,
  personalMonth: NumberResult.optional(),
  /** Numbers that carry a karmic debt (Số nợ nghiệp). */
  karmicDebts: z.array(z.object({ number: z.enum(NUMBER_KEYS), debt: z.number().int() })),
  /** Pythagoras birth chart: count of each digit 1–9 in dd/mm/yyyy. */
  chart: z.record(z.string(), z.number().int()),
  /** Arrows: keys like 'full:1-5-9' or 'empty:3-6-9'. */
  arrows: z.array(z.string()),
  options: z.object({ lifePath: z.string(), y: z.string(), keepMasters: z.boolean() }),
});
export type NumerologyResult = z.infer<typeof NumerologyResult>;

const MASTERS = new Set([11, 22, 33]);
const KARMIC = new Set<number>(KARMIC_DEBT);
const digitSum = (n: number) => String(n).split('').reduce((s, c) => s + +c, 0);

/** Reduce to 1–9, keeping 11/22/33 when asked. Returns the chain, e.g. "38 → 11". */
function reduce(n: number, keepMasters: boolean): { value: number; chain: number[] } {
  const chain = [n];
  while (n > 9 && !(keepMasters && MASTERS.has(n))) chain.push((n = digitSum(n)));
  return { value: n, chain };
}
/** One digit, masters included (22 → 4). */
const digit = (n: number) => reduce(n, false).value;

/** `karmic`: whether this number is read for karmic debt (only the core numbers are). */
const result = (sumExpr: string, total: number, keep: boolean, karmic = true): NumberResult => {
  const r = reduce(total, keep);
  const master = MASTERS.has(r.value);
  const karmicDebt = karmic ? r.chain.find((x) => KARMIC.has(x)) ?? null : null;
  const display = master ? `${r.value}/${digit(r.value)}` : karmicDebt !== null ? `${karmicDebt}/${r.value}` : `${r.value}`;
  return { value: r.value, master, compound: total, karmicDebt, display, steps: `${sumExpr} = ${r.chain.join(' → ')}` };
};

/** Vietnamese name → A–Z: strip diacritics (NFD), đ → d, drop everything else. */
export const normalizeName = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toUpperCase().replace(/[^A-Z ]+/g, ' ').replace(/\s+/g, ' ').trim();

export const letterValue = (c: string) => ((c.charCodeAt(0) - 65) % 9) + 1;

/** Sum the letters of each name part, reduce each part to one digit, add the parts, then reduce. */
function nameNumber(parts: string[], pick: (c: string, part: string) => boolean, keep: boolean): NumberResult {
  const partSteps: string[] = [];
  let total = 0;
  for (const p of parts) {
    const letters = [...p].filter((c) => pick(c, p));
    if (!letters.length) continue;
    const r = reduce(letters.reduce((a, c) => a + letterValue(c), 0), false);
    total += r.value;
    partSteps.push(`${p}: ${letters.map((c) => `${c}${letterValue(c)}`).join('+')} = ${r.chain.join(' → ')}`);
  }
  const r = result(partSteps.length > 1 ? 'tổng các phần' : 'tổng', total, keep);
  return { ...r, steps: `${partSteps.join('; ')}${partSteps.length ? '; ' : ''}${r.steps}` };
}

const ARROWS = [[1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 4, 7], [2, 5, 8], [3, 6, 9], [1, 5, 9], [3, 5, 7]] as const;

export function numerology(raw: NumerologyInput): NumerologyResult {
  const input = NumerologyInput.parse(raw);
  const { birth: b, options: o } = input;
  const keep = o.keepMasters;
  const name = normalizeName(input.fullName);
  if (!name) throw new Error('fullName: no letters after removing diacritics');
  const parts = name.split(' ');
  const isVowel = (c: string, part: string) => 'AEIOU'.includes(c)
    || (c === 'Y' && (o.y === 'vowel' || (o.y === 'auto' && !/[AEIOU]/.test(part))));
  const digits = `${String(b.d).padStart(2, '0')}${String(b.m).padStart(2, '0')}${b.y}`;

  let lifePath: NumberResult;
  if (o.lifePath === 'sum-all') {
    lifePath = result(digits.split('').join('+'), digitSum(+digits), keep);
  } else {
    const [d, m, y] = [reduce(b.d, keep), reduce(b.m, keep), reduce(digitSum(b.y), keep)];
    const r = result(`${d.value}+${m.value}+${y.value}`, d.value + m.value + y.value, keep);
    lifePath = { ...r, steps: `ngày ${d.chain.join('→')}; tháng ${m.chain.join('→')}; năm ${b.y}: ${y.chain.join('→')}; ${r.steps}` };
  }
  const expression = nameNumber(parts, () => true, keep);
  const soulUrge = nameNumber(parts, isVowel, keep);
  const personality = nameNumber(parts, (c, p) => !isVowel(c, p), keep);
  // Thái độ is always reduced to 1–9 (Decoz, and the Vietnamese references): no master numbers here.
  const attitude = result(`ngày ${b.d} + tháng ${b.m}`, b.d + b.m, false, false);
  const birthday = result(`ngày ${b.d}`, b.d, keep);
  const lp1 = digit(lifePath.value), ex1 = digit(expression.value);
  const maturity = result(`Đường đời ${lp1} + Sứ mệnh ${ex1}`, lp1 + ex1, keep, false);
  // Personal year/month are always reduced to 1–9 (no masters), as in most references.
  const py = reduce(b.d, false).value + reduce(b.m, false).value + reduce(digitSum(input.forYear), false).value;
  const personalYear = result(`ngày ${reduce(b.d, false).value} + tháng ${reduce(b.m, false).value} + năm ${input.forYear}→${reduce(digitSum(input.forYear), false).value}`, py, false, false);
  const personalMonth = input.forMonth ? result(`${personalYear.value}+${input.forMonth}`, personalYear.value + input.forMonth, false, false) : undefined;

  const numbers = { lifePath, expression, personality, soulUrge, attitude, birthday, maturity };
  const karmicDebts = (['lifePath', 'expression', 'personality', 'soulUrge', 'birthday'] as const)
    .filter((k) => numbers[k].karmicDebt !== null).map((k) => ({ number: k, debt: numbers[k].karmicDebt! }));

  const chart: Record<string, number> = {};
  for (let i = 1; i <= 9; i++) chart[i] = [...digits].filter((c) => +c === i).length;
  const arrows: string[] = [];
  for (const a of ARROWS) {
    const key = a.join('-');
    if (a.every((n) => chart[n]! > 0)) arrows.push(`full:${key}`);
    else if (a.every((n) => chart[n] === 0)) arrows.push(`empty:${key}`);
  }

  return NumerologyResult.parse({
    system: 'pythagorean', normalizedName: name, ...numbers, personalYear,
    ...(personalMonth ? { personalMonth } : {}), karmicDebts, chart, arrows, options: o,
  });
}
