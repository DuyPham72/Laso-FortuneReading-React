import { describe, expect, it } from 'vitest';
import { angles, placidus, westernChart, dignity } from './index.js';
import golden from './golden.json' with { type: 'json' };
import { normalizeBirth } from '../time/index.js';

const arcmin = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180) * 60;

/** Build a BirthMoment from a UTC instant with a fixed offset, so the instant is exactly the fixture's. */
const momentAt = (c: (typeof golden.charts)[number], time = true) => {
  const d = new Date(c.utc);
  return normalizeBirth({
    date: { kind: 'solar', y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() },
    time: time ? { h: d.getUTCHours(), mi: d.getUTCMinutes() } : null, gender: 'female',
    place: { name: c.name, lat: c.lat, lon: c.lon, country: 'other', zone: 'UTC' }, options: { utcOffsetMinutes: 0 },
  });
};

// Brief §7 tolerances: planets ≤ 1′ (Moon ≤ 2′), ASC/MC ≤ 2′, Placidus cusps ≤ 5′.
// Mean Lilith: Meeus' mean-perigee series vs Swiss Ephemeris' fuller model differ by up to ~7′.
const TOL: Record<string, number> = { Moon: 2, MeanNode: 1, TrueNode: 2, MeanLilith: 10 };

describe(`vs ${golden.source}`, () => {
  for (const c of golden.charts) {
    describe(`${c.name} ${c.utc}`, () => {
      const r = westernChart(momentAt(c));
      it('bodies', () => {
        for (const p of r.positions) {
          const key = p.body === 'MeanLilith' ? 'MeanApogee' : p.body;
          const ref = (c.positions as Record<string, { lon: number; speed: number }>)[key]!;
          expect(arcmin(p.lon, ref.lon), `${p.body}`).toBeLessThanOrEqual(TOL[p.body] ?? 1);
          // The true node often stands still; only compare direction when it is clearly moving.
          if (p.body !== 'TrueNode' || Math.abs(ref.speed) > 0.05) expect(p.retrograde, `${p.body} retrograde`).toBe(ref.speed < 0);
        }
      });
      it('ASC/MC ≤ 2′', () => {
        expect(arcmin(r.angles!.asc, c.asc)).toBeLessThanOrEqual(2);
        expect(arcmin(r.angles!.mc, c.mc)).toBeLessThanOrEqual(2);
      });
      if (Math.abs(c.lat) < 66) it('Placidus cusps ≤ 5′', () => {
        expect(r.houses!.system).toBe('placidus');
        r.houses!.cusps.forEach((x, i) => expect(arcmin(x, c.placidus[i]!), `cusp ${i + 1}`).toBeLessThanOrEqual(5));
      });
      else it('Placidus undefined → Whole Sign with a warning', () => {
        expect(r.houses!.system).toBe('wholeSign');
        expect(r.warnings.map((w) => w.code)).toContain('houses.placidusUndefined');
        r.houses!.cusps.forEach((x, i) => expect(arcmin(x, c.wholeSign[i]!)).toBeLessThan(0.01));
      });
      it('Equal and Whole Sign', () => {
        const eq = westernChart(momentAt(c), { houseSystem: 'equal' }).houses!.cusps;
        eq.forEach((x, i) => expect(arcmin(x, c.equal[i]!)).toBeLessThanOrEqual(2));
        const ws = westernChart(momentAt(c), { houseSystem: 'wholeSign' }).houses!.cusps;
        ws.forEach((x, i) => expect(arcmin(x, c.wholeSign[i]!)).toBeLessThan(0.01));
      });
    });
  }
});

describe('chart features', () => {
  const c = golden.charts[0]!;
  it('unknown time: no angles or houses, a warning', () => {
    const r = westernChart(momentAt(c, false));
    expect(r.angles).toBeNull();
    expect(r.houses).toBeNull();
    expect(r.positions.every((p) => p.house === null)).toBe(true);
    expect(r.warnings[0]?.code).toBe('western.noTime');
  });
  it('aspects respect orbs; minor aspects are opt-in', () => {
    const r = westernChart(momentAt(c));
    expect(r.aspects.every((a) => a.orb <= 8)).toBe(true);
    expect(r.aspects.some((a) => a.type === 'quincunx' || a.type === 'semisextile')).toBe(false);
    const wide = westernChart(momentAt(c), { minorAspects: true, orbs: { quincunx: 5, semisextile: 5 } });
    expect(wide.aspects.length).toBeGreaterThanOrEqual(r.aspects.length);
  });
  it('essential dignities (traditional; outer planets modern domicile/detriment only)', () => {
    expect(dignity('Sun', 4)).toBe('Miếu'); // Leo
    expect(dignity('Sun', 0)).toBe('Vượng'); // Aries
    expect(dignity('Sun', 10)).toBe('Tù'); // Aquarius
    expect(dignity('Sun', 6)).toBe('Hãm'); // Libra
    expect(dignity('Mercury', 5)).toBe('Miếu, Vượng'); // Virgo
    expect(dignity('Mercury', 11)).toBe('Tù, Hãm'); // Pisces
    expect(dignity('Venus', 11)).toBe('Vượng'); // Pisces
    expect(dignity('Saturn', 6)).toBe('Vượng'); // Libra
    expect(dignity('Pluto', 7)).toBe('Miếu'); // Scorpio
    expect(dignity('Uranus', 6)).toBeNull();
    expect(dignity('TrueNode', 0)).toBeNull();
  });
  it('house rulers: sign on the cusp, its ruler and the house the ruler is in', () => {
    const r = westernChart(momentAt(c));
    expect(r.houseRulers).toHaveLength(12);
    for (const h of r.houseRulers!) {
      const trad = r.positions.find((p) => p.name === h.traditional)!;
      expect(h.traditionalIn).toBe(trad.house);
    }
  });
  it('distribution counts ten planets', () => {
    const r = westernChart(momentAt(c));
    expect(Object.values(r.distribution.element).reduce((a, b) => a + b, 0)).toBe(10);
    expect(Object.values(r.distribution.modality).reduce((a, b) => a + b, 0)).toBe(10);
  });
  it('angles helper: MC is on the meridian, ASC 90° ahead of it at the equator at equinox RAMC 0', () => {
    expect(placidus(0, 0, 0, 23.44, 70)).toBeNull();
    const a = angles(new Date('2000-03-20T12:00:00Z'), 0, 0);
    expect(arcmin(a.asc, a.mc + 90)).toBeLessThan(5 * 60);
  });
});
