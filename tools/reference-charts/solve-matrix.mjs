// Dev-only: search for Ma trận formulas that fit every chart fetched by fetch-bandosao.mjs.
import { readdirSync, readFileSync } from 'node:fs';
const RAW = new URL('./raw/bandosao/', import.meta.url);
const r22 = (n) => { while (n > 22) n = String(n).split('').reduce((s, c) => s + +c, 0); return n; };
const ds = (n) => String(n).split('').reduce((s, c) => s + +c, 0);
const charts = readdirSync(RAW).map((f) => JSON.parse(readFileSync(new URL(f, RAW), 'utf8')));
const base = ([d, m, y]) => {
  const A = r22(d), B = r22(m), C = r22(ds(y)), D = r22(A + B + C), E = r22(A + B + C + D);
  const F = r22(A + B), G = r22(B + C), H = r22(C + D), I = r22(D + A);
  const a1 = r22(A + E), b1 = r22(B + E), c1 = r22(C + E), d1 = r22(D + E);
  const a2 = r22(A + a1), b2 = r22(B + b1), c2 = r22(C + c1), d2 = r22(D + d1), a3 = r22(a1 + E), b3 = r22(b1 + E);
  const love = r22(d1 + c1), money = r22(c1 + love), lm = r22(love + money);
  const fc = r22(F + G + H + I), Fe = r22(F + E), Ge = r22(G + E), He = r22(H + E), Ie = r22(I + E);
  return { A, B, C, D, E, F, G, H, I, a1, b1, c1, d1, a2, b2, c2, d2, a3, b3, love, money, lm, fc, Fe, Ge, He, Ie };
};
const rows = charts.map((c) => ({ b: base(c.date), n: c.chart.chart.nodes }));
const keys = Object.keys(rows[0].b);
for (const t of ['love_past', 'love_present', 'love_future', 'money_base', 'money_channel', 'money_flow', 'money_block', 'money_growth', 'talent_self', 'talent_maternal', 'talent_paternal', 'generation_center', 'generation_center_1', 'generation_top_1', 'generation_top_2', 'generation_right_1', 'generation_right_2', 'generation_bottom_1', 'generation_left_1', 'generation_left_2', 'purpose_spiritual']) {
  const hits = [];
  for (const k of keys) if (rows.every((r) => r.b[k] === r.n[t])) hits.push(k);
  for (const [i, k] of keys.entries()) for (const l of keys.slice(i)) if (rows.every((r) => r22(r.b[k] + r.b[l]) === r.n[t])) hits.push(`${k}+${l}`);
  console.log(t.padEnd(20), hits.slice(0, 6).join('  ') || '—');
}
console.log(JSON.stringify(rows[0].n));
let bad = 0;
for (const [ci, c] of charts.entries()) {
  const b = rows[ci].b, n = c.chart.chart.nodes, ch = c.chart.chart;
  // existing engine points
  const sky = r22(b.B + b.D), earth = r22(b.A + b.C), pers = r22(sky + earth), male = r22(b.F + b.H), fem = r22(b.G + b.I), soc = r22(male + fem), spi = r22(pers + soc);
  const exp = { character_self: b.A, character_social: b.B, soul_task: b.C, main_lesson: b.D, center: b.E, generation_top: b.F, generation_right: b.G, generation_bottom: b.H, generation_left: b.I,
    karmic_tail_1: b.d1, karmic_tail_2: b.d2, sky_line: sky, earth_line: earth, purpose_personal: pers, line_father: male, line_mother: fem, purpose_social: soc, purpose_spiritual: spi };
  for (const [k, v] of Object.entries(exp)) if (n[k] !== v) { bad++; console.log(c.date, k, 'ours', v, 'bandosao', n[k]); }
  // age cycle: octagon A F B G C H D I at 0,10,…,70; halve each side three times
  const oct = [b.A, b.F, b.B, b.G, b.C, b.H, b.D, b.I];
  const age = new Map();
  oct.forEach((v, i) => {
    const a = oct[i], z = oct[(i + 1) % 8], mid = r22(a + z), q1 = r22(a + mid), q3 = r22(mid + z);
    const pts = [[0, a], [5, mid], [2.5, q1], [7.5, q3], [1.25, r22(a + q1)], [3.75, r22(q1 + mid)], [6.25, r22(mid + q3)], [8.75, r22(q3 + z)]];
    for (const [o, e] of pts) age.set(i * 10 + o, e);
  });
  for (const x of ch.ageCycle) if (age.get(x.age) !== x.energy) { bad++; console.log(c.date, 'age', x.age, 'ours', age.get(x.age), 'bandosao', x.energy); }
  // chakras: physics = A, a2, a1, a3, E, c1, C; energy = B, b2, b1, b3, E, d1, D; emotions = sum
  const phys = [b.A, b.a2, b.a1, b.a3, b.E, b.c1, b.C], ener = [b.B, b.b2, b.b1, b.b3, b.E, b.d1, b.D];
  ch.chakras.forEach((k, i) => { const e = [phys[i], ener[i], r22(phys[i] + ener[i])]; if (e.join() !== [k.physics, k.energy, k.emotions].join()) { bad++; console.log(c.date, k.key, 'ours', e, 'bandosao', [k.physics, k.energy, k.emotions]); } });
  const tot = [r22(phys.reduce((s, x) => s + x)), r22(ener.reduce((s, x) => s + x))]; tot.push(r22(tot[0] + tot[1]));
  if (tot.join() !== [ch.chakraTotal.physics, ch.chakraTotal.energy, ch.chakraTotal.emotions].join()) { bad++; console.log(c.date, 'total ours', tot, 'bandosao', ch.chakraTotal); }
}
console.log('mismatches', bad, 'of', charts.length, 'charts; ages listed', charts[0].chart.chart.ageCycle.length);
