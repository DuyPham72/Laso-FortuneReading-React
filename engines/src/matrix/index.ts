// Ma trận 22 năng lượng (method by Natalia Ladini, ~2006). Everything derives from day, month and
// year digit-sum by addition; any value > 22 is replaced by its digit sum until ≤ 22.
// Every point is checked against reference charts (golden tests); love/money lines, the health table and the
// age cycle follow bandosao.me (13 charts, fetched 2026-11-28 by tools/reference-charts/fetch-bandosao.mjs).
import { z } from 'zod';

export const MatrixInput = z.object({
  birth: z.object({ y: z.number().int().min(1800).max(2300), m: z.number().int().min(1).max(12), d: z.number().int().min(1).max(31) }),
});
export type MatrixInput = z.input<typeof MatrixInput>;

const Energy = z.number().int().min(1).max(22);
const Point = z.object({ value: Energy, steps: z.string() });
export type MatrixPoint = z.infer<typeof Point>;

export const MatrixResult = z.object({
  /** Main square: A left (day), B top (month), C right (year), D bottom, E centre. */
  A: Point, B: Point, C: Point, D: Point, E: Point,
  /** Ancestral square (diagonals): F top-left = A+B, G top-right = B+C, H bottom-right = C+D, I bottom-left = D+A. */
  F: Point, G: Point, H: Point, I: Point,
  /** Karmic tail, from the bottom point inwards: D, D+(D+E), D+E. */
  karmicTail: z.tuple([Point, Point, Point]),
  purposes: z.object({ sky: Point, earth: Point, personal: Point, male: Point, female: Point, social: Point, spiritual: Point }),
  /** Love line, from the karmic tail (D+E) to the heart point (C+E) + (D+E). */
  love: z.object({ past: Point, present: Point, future: Point }),
  /** Money line, from C inwards: C, C+E, C+(C+E); the heart point; and heart + (C+E). */
  money: z.object({ base: Point, channel: Point, flow: Point, block: Point, growth: Point }),
  /** Health table, crown to root: physics down the A arm then C, energy down the B arm then D, emotions = their sum. */
  health: z.object({
    rows: z.array(z.object({ chakra: z.string(), physics: Energy, energy: Energy, emotions: Energy })).length(7),
    total: z.object({ physics: Energy, energy: Energy, emotions: Energy }),
  }),
  /** Age cycle: the octagon A F B G C H D I at ages 0, 10 … 70, each side halved three times (every 1¼ years to 78¾). */
  ageCycle: z.array(z.object({ age: z.number(), value: Energy, major: z.boolean() })).length(64),
});
export type MatrixResult = z.infer<typeof MatrixResult>;

const digitSum = (n: number) => String(n).split('').reduce((s, c) => s + +c, 0);
/** Reduce to 1–22 by repeated digit sums. */
export function reduce22(n: number): { value: number; chain: number[] } {
  const chain = [n];
  while (n > 22) chain.push((n = digitSum(n)));
  return { value: n, chain };
}
const pt = (label: string, n: number): MatrixPoint => {
  const r = reduce22(n);
  return { value: r.value, steps: `${label} = ${r.chain.join(' → ')}` };
};
const add = (...ps: [string, MatrixPoint][]) => pt(ps.map(([k, p]) => `${k}(${p.value})`).join(' + '), ps.reduce((s, [, p]) => s + p.value, 0));

export function destinyMatrix(raw: MatrixInput): MatrixResult {
  const { birth: b } = MatrixInput.parse(raw);
  const A = pt(`ngày ${b.d}`, b.d);
  const B = pt(`tháng ${b.m}`, b.m);
  const C = pt(`năm ${b.y}: ${String(b.y).split('').join('+')}`, digitSum(b.y));
  const D = add(['A', A], ['B', B], ['C', C]);
  const E = add(['A', A], ['B', B], ['C', C], ['D', D]);
  const F = add(['A', A], ['B', B]), G = add(['B', B], ['C', C]), H = add(['C', C], ['D', D]), I = add(['D', D], ['A', A]);
  const DE = add(['D', D], ['E', E]);
  const tail: [MatrixPoint, MatrixPoint, MatrixPoint] = [D, add(['D', D], ['D+E', DE]), DE];
  const sky = add(['B', B], ['D', D]), earth = add(['A', A], ['C', C]);
  const personal = add(['trời', sky], ['đất', earth]);
  const male = add(['F', F], ['H', H]), female = add(['G', G], ['I', I]);
  const social = add(['nam', male], ['nữ', female]);
  const spiritual = add(['cá nhân', personal], ['xã hội', social]);

  const AE = add(['A', A], ['E', E]), BE = add(['B', B], ['E', E]), CE = add(['C', C], ['E', E]);
  const heart = add(['C+E', CE], ['D+E', DE]);
  const love = { past: DE, present: add(['D+E', DE], ['tim', heart]), future: heart };
  const money = { base: C, channel: CE, flow: add(['C', C], ['C+E', CE]), block: heart, growth: add(['C+E', CE], ['tim', heart]) };

  const r = (n: number) => reduce22(n).value;
  const physics = [A.value, r(A.value + AE.value), AE.value, r(AE.value + E.value), E.value, CE.value, C.value];
  const energy = [B.value, r(B.value + BE.value), BE.value, r(BE.value + E.value), E.value, DE.value, D.value];
  const CHAKRAS = ['Sahasrara', 'Ajna', 'Vishuddha', 'Anahata', 'Manipura', 'Svadhisthana', 'Muladhara'];
  const rows = CHAKRAS.map((chakra, i) => ({ chakra, physics: physics[i]!, energy: energy[i]!, emotions: r(physics[i]! + energy[i]!) }));
  const sum = (k: 'physics' | 'energy' | 'emotions') => r(rows.reduce((s, x) => s + x[k], 0));
  const health = { rows, total: { physics: sum('physics'), energy: sum('energy'), emotions: sum('emotions') } };

  const oct = [A, F, B, G, C, H, D, I].map((p) => p.value);
  const ageCycle = oct.flatMap((a, i) => {
    const z = oct[(i + 1) % 8]!, mid = r(a + z), q1 = r(a + mid), q3 = r(mid + z);
    return ([[0, a], [1.25, r(a + q1)], [2.5, q1], [3.75, r(q1 + mid)], [5, mid], [6.25, r(mid + q3)], [7.5, q3], [8.75, r(q3 + z)]] as const)
      .map(([o, value]) => ({ age: i * 10 + o, value, major: o === 0 || o === 5 }));
  });
  return MatrixResult.parse({ A, B, C, D, E, F, G, H, I, karmicTail: tail, purposes: { sky, earth, personal, male, female, social, spiritual }, love, money, health, ageCycle });
}
