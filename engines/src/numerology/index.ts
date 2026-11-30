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
  /** Biểu đồ tên: how many letters of the name carry each digit 1–9. */
  nameChart: z.record(z.string(), z.number().int()),
  /** Biểu đồ tổng hợp (birth + name) and the arrows read on it. */
  combinedChart: z.record(z.string(), z.number().int()),
  combinedArrows: z.array(z.string()),
  nameArrows: z.array(z.string()),
  /** Four pinnacles (đỉnh cao) and four challenges (thử thách), with their age spans (to: null = rest of life). */
  pinnacles: z.array(z.object({ value: z.number().int(), display: z.string(), from: z.number().int(), to: z.number().int().nullable(), steps: z.string() })),
  challenges: z.array(z.object({ value: z.number().int(), from: z.number().int(), to: z.number().int().nullable(), steps: z.string() })),
  /** Digits missing from the name (bài học), the most frequent digit(s) in it (đam mê ẩn), and the balance number. */
  karmicLessons: z.array(z.number().int()),
  hiddenPassion: z.array(z.number().int()),
  balance: NumberResult,
  /** Bridge numbers: the gap between Đường đời and Sứ mệnh, and between Linh hồn and Nhân cách. */
  bridges: z.object({ lifeExpression: z.number().int(), soulPersonality: z.number().int() }),
  /** Age reached in forYear (forYear − birth year), used to pick the current pinnacle and challenge. */
  age: z.number().int(),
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

  const chart: Record<string, number> = {}, nameChart: Record<string, number> = {}, combinedChart: Record<string, number> = {};
  const letters = [...name.replace(/ /g, '')];
  for (let i = 1; i <= 9; i++) {
    chart[i] = [...digits].filter((c) => +c === i).length;
    nameChart[i] = letters.filter((c) => letterValue(c) === i).length;
    combinedChart[i] = chart[i]! + nameChart[i]!;
  }
  const arrowsOf = (c: Record<string, number>) => {
    const out: string[] = [];
    for (const a of ARROWS) {
      const key = a.join('-');
      if (a.every((n) => c[n]! > 0)) out.push(`full:${key}`);
      else if (a.every((n) => c[n] === 0)) out.push(`empty:${key}`);
    }
    return out;
  };
  const arrows = arrowsOf(chart), combinedArrows = arrowsOf(combinedChart), nameArrows = arrowsOf(nameChart);

  // Pinnacles and challenges from month, day and year each reduced to one digit. The first pinnacle ends at
  // 36 minus the (one-digit) life path; each later one lasts nine years, the last for the rest of life.
  const M = digit(b.m), D = digit(b.d), Y = digit(digitSum(b.y));
  const end1 = 36 - lp1;
  const spans: [number, number | null][] = [[0, end1], [end1 + 1, end1 + 9], [end1 + 10, end1 + 18], [end1 + 19, null]];
  const pin = (expr: string, total: number) => { const r = result(expr, total, keep, false); return { value: r.value, display: r.display, steps: r.steps }; };
  const p1 = pin(`tháng ${M} + ngày ${D}`, M + D), p2 = pin(`ngày ${D} + năm ${Y}`, D + Y);
  const p3 = pin(`đỉnh 1 (${digit(p1.value)}) + đỉnh 2 (${digit(p2.value)})`, digit(p1.value) + digit(p2.value)), p4 = pin(`tháng ${M} + năm ${Y}`, M + Y);
  const pinnacles = [p1, p2, p3, p4].map((x, i) => ({ ...x, from: spans[i]![0], to: spans[i]![1] }));
  const c1 = Math.abs(M - D), c2 = Math.abs(D - Y), c3 = Math.abs(c1 - c2), c4 = Math.abs(M - Y);
  const cSteps = [`|tháng ${M} − ngày ${D}| = ${c1}`, `|ngày ${D} − năm ${Y}| = ${c2}`, `|thử thách 1 (${c1}) − thử thách 2 (${c2})| = ${c3}`, `|tháng ${M} − năm ${Y}| = ${c4}`];
  const challenges = [c1, c2, c3, c4].map((v, i) => ({ value: v, from: spans[i]![0], to: spans[i]![1], steps: cSteps[i]! }));

  const karmicLessons = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((i) => nameChart[i] === 0);
  const most = Math.max(...Object.values(nameChart));
  const hiddenPassion = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((i) => nameChart[i] === most);
  const initials = parts.map((x) => x[0]!);
  const balance = result(`chữ cái đầu ${initials.map((c) => `${c}${letterValue(c)}`).join('+')}`, initials.reduce((a, c) => a + letterValue(c), 0), false, false);
  const bridges = { lifeExpression: Math.abs(lp1 - ex1), soulPersonality: Math.abs(digit(soulUrge.value) - digit(personality.value)) };

  return NumerologyResult.parse({
    system: 'pythagorean', normalizedName: name, ...numbers, personalYear,
    ...(personalMonth ? { personalMonth } : {}), karmicDebts, chart, arrows, nameChart, combinedChart, combinedArrows, nameArrows,
    pinnacles, challenges, karmicLessons, hiddenPassion, balance, bridges, age: input.forYear - b.y, options: o,
  });
}
