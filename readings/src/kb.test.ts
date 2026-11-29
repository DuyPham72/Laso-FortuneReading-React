import { describe, expect, it } from 'vitest';
import { normalizeBirth } from '@laso/engines/time';
import { numerology } from '@laso/engines/numerology';
import { destinyMatrix } from '@laso/engines/matrix';
import { bazi } from '@laso/engines/bazi';
import { westernChart } from '@laso/engines/western';
import { tuvi } from '@laso/engines/tuvi';
import { read, resolve, synthesize, numerologyRequests, matrixRequests, baziRequests, westernRequests, tuviRequests, SYNTHESIS_NOTE } from './index.js';

const m = normalizeBirth({ date: { kind: 'solar', y: 1998, m: 3, d: 21 }, time: { h: 9, mi: 30 }, gender: 'female', name: 'Nguyễn Văn An', place: { name: 'Hà Nội', lat: 21.025, lon: 105.841, country: 'VN' } });
const requests = [
  ...numerologyRequests(numerology({ fullName: 'Nguyễn Văn An', birth: m.civil, forYear: 2026 })),
  ...matrixRequests(destinyMatrix({ birth: m.civil })),
  ...baziRequests(bazi(m, { forYear: 2026 })),
  ...westernRequests(westernChart(m)),
  ...tuviRequests(tuvi(m, { forYear: 2026 })),
];
const readings = read(requests);

describe('resolution chain', () => {
  it('exact → shorter prefix → fallback', () => {
    expect(resolve('tuvi.star.tu_vi.menh.mieu')!.key).toBe('tuvi.star.tu_vi.menh');
    expect(resolve('tuvi.star.that_sat.quan_loc.ham')!.key).toBe('tuvi.star.that_sat');
    expect(resolve('western.planet.moon.leo')!.key).toBe('western.planet.moon.leo');
    expect(resolve('western.planet.jupiter.leo')!.key).toBe('western._fallback');
    expect(resolve('numerology.number.33.life_path')!.key).toBe('numerology.number.33.life_path');
    expect(resolve('numerology.number.33.other_position')!.key).toBe('numerology._fallback');
  });
});

describe('readings for one real chart', () => {
  it('every system contributes, templates are filled, rules are deterministic', () => {
    expect(new Set(readings.map((r) => r.system))).toEqual(new Set(['numerology', 'matrix', 'bazi', 'western', 'tuvi']));
    for (const r of readings) expect(`${r.title} ${r.summary} ${r.detail}`).not.toMatch(/\{\w+\}/);
    expect(read(requests).map((r) => r.entry.key)).toEqual(readings.map((r) => r.entry.key));
  });
  it('life path 33 for 21/03/1998', () => {
    expect(readings.find((r) => r.requestedKey === 'numerology.number.33.life_path')?.title).toBe('Số Đường đời 33 (số Master): người nâng đỡ');
  });
});

describe('synthesis', () => {
  const s = synthesize(readings);
  it('covers all 9 themes, no scores', () => {
    expect(s.map((t) => t.theme)).toEqual(['core', 'emotion', 'mind', 'career', 'money', 'relationships', 'family', 'growth', 'now']);
    expect(JSON.stringify(s)).not.toMatch(/score|percent|%/i);
  });
  it('convergent labels come from ≥ 3 distinct systems, divergent pairs from opposite labels', () => {
    for (const t of s) {
      for (const c of t.convergent) expect(new Set(c.systems).size).toBeGreaterThanOrEqual(3);
      for (const d of t.divergent) { expect(d.a.systems.length).toBeGreaterThan(0); expect(d.b.systems.length).toBeGreaterThan(0); }
    }
  });
  it('the "now" theme hears from several systems', () => {
    expect(Object.keys(s.find((t) => t.theme === 'now')!.bySystem).sort()).toEqual(['bazi', 'numerology', 'tuvi']);
  });
  it('carries the Barnum note', () => expect(SYNTHESIS_NOTE).toMatch(/Barnum/));
});
