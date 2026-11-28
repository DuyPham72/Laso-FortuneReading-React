// Thần số học — Pythagorean system (A=1 … I=9, J=1 …). Every number carries its addition steps.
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
    /** Y is a vowel in Vietnamese (Duy, Thủy, Mỹ); 'consonant' follows strict English usage. */
    y: z.enum(['vowel', 'consonant']).default('vowel'),
    keepMasters: z.boolean().default(true),
  }).default({ lifePath: 'sum-all', y: 'vowel', keepMasters: true }),
});
export type NumerologyInput = z.input<typeof NumerologyInput>;

export const NumberResult = z.object({ value: z.number().int(), master: z.boolean(), steps: z.string() });
export type NumberResult = z.infer<typeof NumberResult>;

export const NumerologyResult = z.object({
  system: z.literal('pythagorean'),
  normalizedName: z.string(),
  lifePath: NumberResult,
  expression: NumberResult,
  soulUrge: NumberResult,
  personality: NumberResult,
  birthday: NumberResult,
  maturity: NumberResult,
  personalYear: NumberResult,
  personalMonth: NumberResult.optional(),
  /** Pythagoras birth chart: count of each digit 1–9 in dd/mm/yyyy. */
  chart: z.record(z.string(), z.number().int()),
  /** Arrows: keys like 'full:1-5-9' or 'empty:3-6-9'. */
  arrows: z.array(z.string()),
  options: z.object({ lifePath: z.string(), y: z.string(), keepMasters: z.boolean() }),
});
export type NumerologyResult = z.infer<typeof NumerologyResult>;

const MASTERS = new Set([11, 22, 33]);
const digitSum = (n: number) => String(n).split('').reduce((s, c) => s + +c, 0);

/** Reduce to 1–9, keeping 11/22/33 when asked. Returns the chain, e.g. "38 → 11". */
function reduce(n: number, keepMasters: boolean): { value: number; chain: number[] } {
  const chain = [n];
  while (n > 9 && !(keepMasters && MASTERS.has(n))) chain.push((n = digitSum(n)));
  return { value: n, chain };
}
const result = (sumExpr: string, total: number, keep: boolean): NumberResult => {
  const r = reduce(total, keep);
  return { value: r.value, master: MASTERS.has(r.value), steps: `${sumExpr} = ${r.chain.join(' → ')}` };
};

/** Vietnamese name → A–Z: strip diacritics (NFD), đ → d, drop everything else. */
export const normalizeName = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toUpperCase().replace(/[^A-Z ]+/g, ' ').replace(/\s+/g, ' ').trim();

export const letterValue = (c: string) => ((c.charCodeAt(0) - 65) % 9) + 1;

/** Sum letters per name part, reduce each part, then add the parts (Pythagorean standard; keeps masters per part). */
function nameNumber(parts: string[], pick: (c: string) => boolean, keep: boolean): NumberResult {
  const partSteps: string[] = [];
  let total = 0;
  for (const p of parts) {
    const letters = [...p].filter(pick);
    if (!letters.length) continue;
    const s = letters.reduce((a, c) => a + letterValue(c), 0);
    const r = reduce(s, keep);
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
  const isVowel = (c: string) => 'AEIOU'.includes(c) || (c === 'Y' && o.y === 'vowel');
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
  const personality = nameNumber(parts, (c) => !isVowel(c), keep);
  const birthday = result(`${b.d}`, b.d, keep);
  const maturity = result(`${lifePath.value}+${expression.value}`, lifePath.value + expression.value, keep);
  // Personal year/month are always reduced to 1–9 (no masters), as in most references.
  const py = reduce(b.d, false).value + reduce(b.m, false).value + reduce(digitSum(input.forYear), false).value;
  const personalYear = result(`ngày ${reduce(b.d, false).value} + tháng ${reduce(b.m, false).value} + năm ${input.forYear}→${reduce(digitSum(input.forYear), false).value}`, py, false);
  const personalMonth = input.forMonth ? result(`${personalYear.value}+${input.forMonth}`, personalYear.value + input.forMonth, false) : undefined;

  const chart: Record<string, number> = {};
  for (let i = 1; i <= 9; i++) chart[i] = [...digits].filter((c) => +c === i).length;
  const arrows: string[] = [];
  for (const a of ARROWS) {
    const key = a.join('-');
    if (a.every((n) => chart[n]! > 0)) arrows.push(`full:${key}`);
    else if (a.every((n) => chart[n] === 0)) arrows.push(`empty:${key}`);
  }

  return NumerologyResult.parse({
    system: 'pythagorean', normalizedName: name, lifePath, expression, soulUrge, personality, birthday, maturity, personalYear,
    ...(personalMonth ? { personalMonth } : {}), chart, arrows, options: o,
  });
}
