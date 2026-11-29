// Western natal chart: tropical, geocentric, apparent positions (true equinox of date) from
// astronomy-engine; angles and houses computed here. Accuracy vs Swiss Ephemeris: see western.test.ts.
import * as A from 'astronomy-engine';
import { z } from 'zod';
import type { BirthMoment, Warning } from '../time/index.js';

export const BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'] as const;
export type BodyName = (typeof BODIES)[number] | 'MeanNode' | 'TrueNode' | 'MeanLilith';
export const BODY_VI: Record<BodyName, string> = {
  Sun: 'Mặt Trời', Moon: 'Mặt Trăng', Mercury: 'Sao Thủy', Venus: 'Sao Kim', Mars: 'Sao Hỏa', Jupiter: 'Sao Mộc', Saturn: 'Sao Thổ',
  Uranus: 'Sao Thiên Vương', Neptune: 'Sao Hải Vương', Pluto: 'Sao Diêm Vương', MeanNode: 'Bắc Giao Điểm (trung bình)',
  TrueNode: 'Bắc Giao Điểm (thực)', MeanLilith: 'Lilith (trung bình)',
};
export const SIGNS_VI = ['Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'] as const;
const ELEMENTS = ['fire', 'earth', 'air', 'water'] as const;
const MODALITIES = ['cardinal', 'fixed', 'mutable'] as const;
const RULER_MODERN: BodyName[] = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Pluto', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const RULER_TRAD: BodyName[] = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
/** Essential dignities by sign index (0 = Bạch Dương). Traditional for the seven classical planets; the outer
 *  planets get their modern domicile and detriment only (their exaltations are disputed). */
const DIGNITY: Partial<Record<BodyName, { dom: number[]; ex?: number; det: number[]; fall?: number }>> = {
  Sun: { dom: [4], ex: 0, det: [10], fall: 6 }, Moon: { dom: [3], ex: 1, det: [9], fall: 7 },
  Mercury: { dom: [2, 5], ex: 5, det: [8, 11], fall: 11 }, Venus: { dom: [1, 6], ex: 11, det: [7, 0], fall: 5 },
  Mars: { dom: [0, 7], ex: 9, det: [6, 1], fall: 3 }, Jupiter: { dom: [8, 11], ex: 3, det: [2, 5], fall: 9 },
  Saturn: { dom: [9, 10], ex: 6, det: [3, 4], fall: 0 },
  Uranus: { dom: [10], det: [4] }, Neptune: { dom: [11], det: [5] }, Pluto: { dom: [7], det: [1] },
};
/** Miếu (domicile), Vượng (exaltation), Tù (detriment), Hãm (fall); several can apply (Sao Thủy ở Xử Nữ). */
export function dignity(body: string, sign: number): string | null {
  const d = DIGNITY[body as BodyName];
  if (!d) return null;
  const out = [d.dom.includes(sign) && 'Miếu', d.ex === sign && 'Vượng', d.det.includes(sign) && 'Tù', d.fall === sign && 'Hãm'].filter(Boolean);
  return out.length ? out.join(', ') : null;
}

export const ASPECTS = { conjunction: 0, opposition: 180, trine: 120, square: 90, sextile: 60, quincunx: 150, semisextile: 30 } as const;
type AspectName = keyof typeof ASPECTS;

export const WesternOptions = z.object({
  houseSystem: z.enum(['placidus', 'wholeSign', 'equal']).default('placidus'),
  orbs: z.object({
    conjunction: z.number().min(0).max(15).default(8), opposition: z.number().min(0).max(15).default(8),
    trine: z.number().min(0).max(15).default(7), square: z.number().min(0).max(15).default(7),
    sextile: z.number().min(0).max(15).default(5), quincunx: z.number().min(0).max(15).default(3),
    semisextile: z.number().min(0).max(15).default(2),
  }).default({ conjunction: 8, opposition: 8, trine: 7, square: 7, sextile: 5, quincunx: 3, semisextile: 2 }),
  minorAspects: z.boolean().default(false),
});
export type WesternOptions = z.input<typeof WesternOptions>;

const Position = z.object({ body: z.string(), name: z.string(), lon: z.number(), speed: z.number(), retrograde: z.boolean(), sign: z.number().int(), signName: z.string(), degree: z.number(), house: z.number().int().nullable(), dignity: z.string().nullable() });
export const WesternResult = z.object({
  positions: z.array(Position),
  angles: z.object({ asc: z.number(), mc: z.number() }).nullable(),
  houses: z.object({ system: z.string(), cusps: z.array(z.number()) }).nullable(),
  aspects: z.array(z.object({ a: z.string(), b: z.string(), type: z.string(), orb: z.number(), applying: z.boolean() })),
  distribution: z.object({ element: z.record(z.string(), z.number()), modality: z.record(z.string(), z.number()) }),
  /** Ruler of each house cusp's sign, and the house each ruler sits in. */
  houseRulers: z.array(z.object({ house: z.number().int(), sign: z.string(), modern: z.string(), traditional: z.string(), modernIn: z.number().int().nullable(), traditionalIn: z.number().int().nullable() })).nullable(),
  warnings: z.array(z.object({ code: z.string(), message: z.string() })),
  method: z.array(z.string()),
});
export type WesternResult = z.infer<typeof WesternResult>;

const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const norm = (x: number) => ((x % 360) + 360) % 360;
const sdiff = (a: number, b: number) => ((a - b + 540) % 360) - 180; // signed a − b in (−180, 180]

// --- positions --------------------------------------------------------------------------------
function bodyLon(b: (typeof BODIES)[number], d: Date): number {
  if (b === 'Moon') return A.EclipticGeoMoon(d).lon;
  return norm(A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(d), A.GeoVector(A.Body[b], d, true))).lon);
}

/** Julian centuries (TT) from J2000. */
const centuries = (d: Date) => A.MakeTime(d).tt / 36525;
/** Nutation in longitude and obliquity, degrees (Meeus ch. 22, ~0.5″). */
function nutation(T: number) {
  const om = (125.04452 - 1934.136261 * T) * D2R, L = (280.4665 + 36000.7698 * T) * D2R, Lp = (218.3165 + 481267.8813 * T) * D2R;
  return {
    dpsi: (-17.2 * Math.sin(om) - 1.32 * Math.sin(2 * L) - 0.23 * Math.sin(2 * Lp) + 0.21 * Math.sin(2 * om)) / 3600,
    deps: (9.2 * Math.cos(om) + 0.57 * Math.cos(2 * L) + 0.1 * Math.cos(2 * Lp) - 0.09 * Math.cos(2 * om)) / 3600,
  };
}
export function trueObliquity(d: Date) {
  const T = centuries(d);
  const eps0 = 23.439291111 - (46.815 * T + 0.00059 * T * T - 0.001813 * T ** 3) / 3600;
  return eps0 + nutation(T).deps;
}
/** Mean lunar node and mean apogee (Lilith), Meeus ch. 47, referred to the true equinox of date. */
function meanNodeAndLilith(d: Date) {
  const T = centuries(d), dpsi = nutation(T).dpsi;
  const node = 125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T ** 3 / 467441 - T ** 4 / 60616000;
  const perigee = 83.3532465 + 4069.0137287 * T - 0.01032 * T * T - T ** 3 / 80053 + T ** 4 / 18999000;
  return { node: norm(node + dpsi), lilith: norm(perigee + 180 + dpsi) };
}
/** Osculating (true) node from the Moon's geocentric state vector, in the true ecliptic of date. */
function trueNode(d: Date) {
  const s = A.GeoMoonState(d), rot = A.Rotation_EQJ_ECT(d);
  const r = A.RotateVector(rot, new A.Vector(s.x, s.y, s.z, s.t)), v = A.RotateVector(rot, new A.Vector(s.vx, s.vy, s.vz, s.t));
  const hx = r.y * v.z - r.z * v.y, hy = r.z * v.x - r.x * v.z;
  return norm(Math.atan2(hx, -hy) * R2D);
}

function speedOf(f: (d: Date) => number, d: Date) {
  const h = 6 * 36e5; // ±6 h central difference, deg/day
  return sdiff(f(new Date(d.getTime() + h)), f(new Date(d.getTime() - h))) / 0.5;
}

// --- angles & houses -------------------------------------------------------------------------
export function angles(d: Date, lat: number, lon: number) {
  const eps = trueObliquity(d) * D2R, ramc = norm(A.SiderealTime(d) * 15 + lon) * D2R, phi = lat * D2R;
  const mc = norm(Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * R2D);
  let asc = norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) * R2D);
  // Inside the polar circles the formula can return the western intersection; keep the ASC in the
  // eastern half (0–180° after the MC), the convention Swiss Ephemeris uses.
  if (norm(asc - mc) > 180) asc = norm(asc + 180);
  return { asc, mc, ramc: ramc * R2D, eps: eps * R2D };
}

/** Placidus cusps 1–12, or null where semi-arcs are undefined (|lat| beyond ~66°). */
export function placidus(asc: number, mc: number, ramc: number, eps: number, lat: number): number[] | null {
  const e = eps * D2R, tphi = Math.tan(lat * D2R);
  const cusp = (fraction: number, above: boolean): number | null => {
    let lam = above ? mc : norm(mc + 180); // fixed-point iteration; δ depends only weakly on λ
    let ra = 0;
    for (let i = 0; i < 50; i++) {
      const dec = Math.asin(Math.sin(e) * Math.sin(lam * D2R));
      const x = -tphi * Math.tan(dec);
      if (Math.abs(x) > 1) return null;
      const dsa = Math.acos(x) * R2D, nsa = 180 - dsa;
      ra = above ? ramc + fraction * dsa : ramc + 180 - fraction * nsa;
      const next = norm(Math.atan2(Math.sin(ra * D2R), Math.cos(ra * D2R) * Math.cos(e)) * R2D);
      if (Math.abs(sdiff(next, lam)) < 1e-9) return next;
      lam = next;
    }
    return lam;
  };
  const c11 = cusp(1 / 3, true), c12 = cusp(2 / 3, true), c2 = cusp(2 / 3, false), c3 = cusp(1 / 3, false);
  if (c11 === null || c12 === null || c2 === null || c3 === null) return null;
  const c = [asc, c2, c3, norm(mc + 180), 0, 0, norm(asc + 180), 0, 0, mc, c11, c12];
  c[4] = norm(c11 + 180); c[5] = norm(c12 + 180); c[7] = norm(c2 + 180); c[8] = norm(c3 + 180);
  return c;
}

const houseOf = (lon: number, cusps: number[]) => {
  for (let i = 0; i < 12; i++) {
    const a = cusps[i]!, b = cusps[(i + 1) % 12]!;
    if (norm(lon - a) < norm(b - a)) return i + 1;
  }
  return 12;
};

// --- chart -----------------------------------------------------------------------------------
export function westernChart(m: BirthMoment, rawOpts: WesternOptions = {}): WesternResult {
  const o = WesternOptions.parse(rawOpts);
  const d = new Date(m.utc), { lat, lon } = m.input.place;
  const warnings: Warning[] = [];
  const method = ['Hoàng đạo nhiệt đới, địa tâm, vị trí biểu kiến (xuân phân thật của ngày) — astronomy-engine (MIT).'];

  const raw: { body: BodyName; lon: number; speed: number }[] = BODIES.map((b) => ({ body: b, lon: bodyLon(b, d), speed: speedOf((t) => bodyLon(b, t), d) }));
  const nl = (t: Date) => meanNodeAndLilith(t);
  raw.push({ body: 'MeanNode', lon: nl(d).node, speed: speedOf((t) => nl(t).node, d) });
  raw.push({ body: 'TrueNode', lon: trueNode(d), speed: speedOf(trueNode, d) });
  raw.push({ body: 'MeanLilith', lon: nl(d).lilith, speed: speedOf((t) => nl(t).lilith, d) });

  let ang: { asc: number; mc: number } | null = null, cusps: number[] | null = null, system: string = o.houseSystem;
  if (m.timeKnown) {
    const a = angles(d, lat, lon);
    ang = { asc: a.asc, mc: a.mc };
    if (Math.abs(lat) > 90 - a.eps) warnings.push({ code: 'western.polar', message: `Vĩ độ ${lat.toFixed(1)}° nằm trong vòng cực: Ascendant và cung nhà kém ổn định, nên dùng Whole Sign.` });
    if (o.houseSystem === 'placidus') {
      cusps = placidus(a.asc, a.mc, a.ramc, a.eps, lat);
      if (!cusps) {
        system = 'wholeSign';
        warnings.push({ code: 'houses.placidusUndefined', message: `Ở vĩ độ ${lat.toFixed(1)}° hệ nhà Placidus không xác định; đã dùng hệ Whole Sign.` });
      }
    }
    if (!cusps) cusps = system === 'equal' ? Array.from({ length: 12 }, (_, i) => norm(a.asc + 30 * i)) : Array.from({ length: 12 }, (_, i) => Math.floor(a.asc / 30) * 30 + 30 * i).map(norm);
    method.push(`Hệ nhà: ${system}; ASC/MC từ giờ sao biểu kiến và độ nghiêng hoàng đạo thật.`);
  } else {
    warnings.push({ code: 'western.noTime', message: 'Không rõ giờ sinh: không tính Ascendant, MC và cung nhà; vị trí Mặt Trăng có thể lệch tới ~7° (tính lúc 12:00).' });
  }

  const positions = raw.map((p) => ({
    body: p.body, name: BODY_VI[p.body], lon: p.lon, speed: p.speed, retrograde: p.speed < 0,
    sign: Math.floor(p.lon / 30), signName: SIGNS_VI[Math.floor(p.lon / 30)]!, degree: p.lon % 30, house: cusps ? houseOf(p.lon, cusps) : null,
    dignity: dignity(p.body, Math.floor(p.lon / 30)),
  }));

  // Aspects between the ten planets (and the angles when the time is known).
  const pts: { id: string; lon: number; speed: number }[] = positions.filter((p) => (BODIES as readonly string[]).includes(p.body)).map((p) => ({ id: p.body, lon: p.lon, speed: p.speed }));
  if (ang) pts.push({ id: 'ASC', lon: ang.asc, speed: 0 }, { id: 'MC', lon: ang.mc, speed: 0 });
  const kinds = (Object.keys(ASPECTS) as AspectName[]).filter((k) => o.minorAspects || (k !== 'quincunx' && k !== 'semisextile'));
  const aspects: WesternResult['aspects'] = [];
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i]!, b = pts[j]!;
      const sep = Math.abs(sdiff(a.lon, b.lon));
      for (const k of kinds) {
        const orb = Math.abs(sep - ASPECTS[k]);
        if (orb > o.orbs[k]) continue;
        const later = Math.abs(Math.abs(sdiff(a.lon + a.speed / 24, b.lon + b.speed / 24)) - ASPECTS[k]);
        aspects.push({ a: a.id, b: b.id, type: k, orb: Math.round(orb * 100) / 100, applying: later < orb });
      }
    }

  const planets = positions.filter((p) => (BODIES as readonly string[]).includes(p.body));
  const element = Object.fromEntries(ELEMENTS.map((e, i) => [e, planets.filter((p) => p.sign % 4 === i).length]));
  const modality = Object.fromEntries(MODALITIES.map((e, i) => [e, planets.filter((p) => p.sign % 3 === i).length]));
  const houseRulers = cusps
    ? cusps.map((c, i) => {
      const s = Math.floor(c / 30), rulerHouse = (b: BodyName) => positions.find((p) => p.body === b)?.house ?? null;
      return { house: i + 1, sign: SIGNS_VI[s]!, modern: BODY_VI[RULER_MODERN[s]!], traditional: BODY_VI[RULER_TRAD[s]!], modernIn: rulerHouse(RULER_MODERN[s]!), traditionalIn: rulerHouse(RULER_TRAD[s]!) };
    })
    : null;
  method.push(`Orb: ${kinds.map((k) => `${k} ${o.orbs[k]}°`).join(', ')}. Áp sát/rời xa theo vận tốc tức thời.`);

  return WesternResult.parse({ positions, angles: ang, houses: cusps ? { system, cusps } : null, aspects, distribution: { element, modality }, houseRulers, warnings, method });
}
