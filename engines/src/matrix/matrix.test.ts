import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { destinyMatrix, reduce22 } from './index.js';
import bandosao from './golden-bandosao.json' with { type: 'json' };

describe('reduce22', () => {
  it.each([[22, 22], [23, 5], [39, 12], [98, 17], [49, 13]])('%i → %i', (n, v) => expect(reduce22(n).value).toBe(v));
});

describe('reference chart: bandosao.me/matrix-ca-nhan, "Nguyễn Văn A", 21/03/1998', () => {
  // Values the site prints as text for this example (fetched 2026-11-27).
  const r = destinyMatrix({ birth: { y: 1998, m: 3, d: 21 } });
  it('Cách bạn nhìn chính mình = A = 21', () => expect(r.A.value).toBe(21));
  it('Cách người khác nhìn bạn = B = 3', () => expect(r.B.value).toBe(3));
  it('Năng lượng trung tâm = E = 21+3+9+6 = 39 → 12', () => expect(r.E.value).toBe(12));
  it('Bài học chính = D = 21+3+9 = 33 → 6', () => expect(r.D.value).toBe(6));
  it('Đuôi nghiệp: trung gian D+E = 18, quá khứ D+(D+E) = 24 → 6', () => {
    expect(r.karmicTail.map((p) => p.value)).toEqual([6, 6, 18]);
  });
  it('C = 1+9+9+8 = 27 → 9, with steps', () => expect(r.C.steps).toBe('năm 1998: 1+9+9+8 = 27 → 9'));
});

describe('properties', () => {
  it('every point is in 1–22 for any date 1800–2300', () => {
    fc.assert(fc.property(fc.integer({ min: 1800, max: 2300 }), fc.integer({ min: 1, max: 12 }), fc.integer({ min: 1, max: 28 }), (y, m, d) => {
      const r = destinyMatrix({ birth: { y, m, d } });
      const all = [r.A, r.B, r.C, r.D, r.E, r.F, r.G, r.H, r.I, ...r.karmicTail, ...Object.values(r.purposes)];
      return all.every((p) => p.value >= 1 && p.value <= 22);
    }), { numRuns: 1000 });
  });
});

describe(`vs ${bandosao.source}`, () => {
  for (const c of bandosao.cases) {
    const [d, m, y] = c.date as [number, number, number];
    it(`${d}/${m}/${y}: every point, love and money lines, health table, age cycle`, () => {
      const r = destinyMatrix({ birth: { y, m, d } }), n = c.nodes, p = r.purposes;
      const ours = {
        character_self: r.A, character_social: r.B, soul_task: r.C, main_lesson: r.D, center: r.E,
        generation_top: r.F, generation_right: r.G, generation_bottom: r.H, generation_left: r.I,
        karmic_tail_1: r.karmicTail[2], karmic_tail_2: r.karmicTail[1],
        sky_line: p.sky, earth_line: p.earth, purpose_personal: p.personal, line_father: p.male, line_mother: p.female, purpose_social: p.social, purpose_spiritual: p.spiritual,
        love_past: r.love.past, love_present: r.love.present, love_future: r.love.future,
        money_base: r.money.base, money_channel: r.money.channel, money_flow: r.money.flow, money_block: r.money.block, money_growth: r.money.growth,
      };
      for (const [k, v] of Object.entries(ours)) expect(v.value, k).toBe(n[k as keyof typeof n]);
      expect(r.health.rows.map((x) => [x.chakra.toLowerCase(), x.physics, x.energy, x.emotions])).toEqual(c.chakras);
      expect(r.health.total).toEqual(c.chakraTotal);
      const age = new Map(r.ageCycle.map((a) => [a.age, a]));
      for (const [a, v, major] of c.ageCycle as [number, number, boolean][]) expect([a, age.get(a)?.value, age.get(a)?.major]).toEqual([a, v, major]);
    });
  }
});

// The three charts in the project's reference worksheet (Google Doc), every point read off the chart image.
describe('reference worksheet charts', () => {
  const v = (p: { value: number }) => p.value;
  const cases: [string, [number, number, number], Record<string, number[]>][] = [
    ['Bùi Gia Khánh', [6, 4, 2006], {
      main: [6, 4, 8, 18, 9], corners: [10, 12, 8, 6], arms: [15, 21, 6, 13, 17, 22, 17, 7, 9, 9],
      ancestors: [19, 11, 21, 6, 17, 7, 15, 21], diagonal: [17, 8, 7], near: [9, 18],
    }],
    ['Khưu Quế Trân', [8, 9, 2006], {
      main: [8, 9, 8, 7, 5], corners: [17, 17, 15, 15], arms: [13, 21, 18, 14, 5, 19, 13, 21, 12, 19],
      ancestors: [9, 8, 9, 8, 7, 22, 7, 22], diagonal: [19, 7, 20], near: [10, 15],
    }],
    ['Lý Xuân An', [1, 6, 2006], {
      main: [1, 6, 8, 15, 3], corners: [7, 14, 5, 16], arms: [4, 5, 7, 9, 15, 12, 11, 19, 18, 6],
      ancestors: [13, 20, 20, 7, 11, 16, 22, 11], diagonal: [11, 11, 22], near: [6, 9],
    }],
  ];
  for (const [name, [d, m, y], exp] of cases) {
    it(name, () => {
      const r = destinyMatrix({ birth: { y, m, d } }), a = r.arms, g = r.ancestors;
      expect([r.A, r.B, r.C, r.D, r.E].map(v)).toEqual(exp.main);
      expect([r.F, r.G, r.H, r.I].map(v)).toEqual(exp.corners);
      expect([a.a1, a.a2, a.a3, a.b1, a.b2, a.b3, a.c1, a.c2, a.d1, a.d2].map(v)).toEqual(exp.arms);
      expect([g.F1, g.F2, g.G1, g.G2, g.H1, g.H2, g.I1, g.I2].map(v)).toEqual(exp.ancestors);
      // love/money diagonal from D+E to C+E: love present, heart, money growth
      expect([r.love.present, r.money.block, r.money.growth].map(v)).toEqual(exp.diagonal);
      // the two points beside the centre (their order differs on one chart, so compare as a set)
      expect(r.nearCentre.map(v).sort((p, q) => p - q)).toEqual([...exp.near!].sort((p, q) => p - q));
    });
  }
});
