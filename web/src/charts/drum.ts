// Geometry shared by every chart: the Đông Sơn sun at the centre and concentric ring sectors.
export const TAU = Math.PI * 2;

/** Point at angle `deg` (0° = 12 o'clock, clockwise) and radius r. */
export const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
};

/** The drum's central star: `rays` sharp points between radii rIn and rOut (Ngọc Lũ: 14 rays). */
export function sunPath(cx: number, cy: number, rOut: number, rIn: number, rays = 14) {
  const pts: string[] = [];
  for (let i = 0; i < rays * 2; i++) {
    const p = polar(cx, cy, i % 2 === 0 ? rOut : rIn, (i * 180) / rays);
    pts.push(`${p.x.toFixed(2)},${p.y.toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

/** Annular sector between radii r0 < r1 and angles a0 < a1 (degrees, clockwise from 12 o'clock). */
export function bandPath(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const large = a1 - a0 > 180 ? 1 : 0;
  const p0 = polar(cx, cy, r1, a0), p1 = polar(cx, cy, r1, a1), p2 = polar(cx, cy, r0, a1), p3 = polar(cx, cy, r0, a0);
  const f = (n: number) => n.toFixed(2);
  return `M${f(p0.x)},${f(p0.y)}A${r1},${r1} 0 ${large} 1 ${f(p1.x)},${f(p1.y)}L${f(p2.x)},${f(p2.y)}A${r0},${r0} 0 ${large} 0 ${f(p3.x)},${f(p3.y)}Z`;
}

// ── Ngọc Lũ drum-face motifs ────────────────────────────────────────────────────────────────────
// After the Ngọc Lũ drum: a 14-ray star, bands of dots and of circles with a centre dot joined by tangent
// lines, and a band of long-beaked flying birds (chim Lạc) moving counterclockwise. The centre is kept
// simple. One bronze colour: the drum is cast metal.

const pt = (p: { x: number; y: number }) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
const dot = (x: number, y: number, r: number) => `M${(x - r).toFixed(2)},${y.toFixed(2)}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`;

/** A ring of `n` small dots at radius r. Fill it. */
export function dotRingPath(cx: number, cy: number, r: number, n: number, dr: number) {
  let d = '';
  for (let i = 0; i < n; i++) { const p = polar(cx, cy, r, (i * 360) / n); d += dot(p.x, p.y, dr); }
  return d;
}

/** Circles with a centre dot joined by tangent lines: `ring` (stroke) and `dots` (fill). */
export function tangentRingPaths(cx: number, cy: number, r: number, n: number, cr: number) {
  let ring = '', dots = '';
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n, b = ((i + 1) * 360) / n, p = polar(cx, cy, r, a);
    ring += dot(p.x, p.y, cr);
    dots += dot(p.x, p.y, cr * 0.28);
    ring += `M${pt(polar(cx, cy, r + cr, a))}L${pt(polar(cx, cy, r - cr, b))}`;
  }
  return { ring, dots };
}

// Flying chim Lạc in profile, local units, heading toward -x with the back toward -y (outward on the ring):
// long beak, crest, one wing swept back, short tail, long legs trailing.
const BIRD: [number, number][] = [
  [-0.74, 0.0], [-0.38, -0.05], [-0.3, -0.2], [-0.25, -0.06], [-0.1, -0.07], [0.3, -0.44], [0.17, -0.09],
  [0.4, -0.06], [0.52, -0.13], [0.46, 0.01], [0.3, 0.05], [0.76, 0.1], [0.28, 0.09], [-0.1, 0.07], [-0.36, 0.035],
];
/** `n` flying birds on radius r, `size` long, all moving counterclockwise. Fill it. */
export function birdRingPath(cx: number, cy: number, r: number, n: number, size: number) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const deg = (i * 360) / n, c = polar(cx, cy, r, deg), phi = ((deg - 90) * Math.PI) / 180 + Math.PI / 2;
    const cos = Math.cos(phi), sin = Math.sin(phi);
    d += 'M' + BIRD.map(([x, y]) => `${(c.x + size * (x * cos - y * sin)).toFixed(2)},${(c.y + size * (x * sin + y * cos)).toFixed(2)}`).join('L') + 'Z';
  }
  return d;
}

export interface MarkPart { d: string; stroke?: number }
/** The NurtuRealm mark in a 200×200 box, one colour. `small` for ≤32 px, `medium` for ~48–64 px, `full` for icons. */
export function drumMark(detail: 'small' | 'medium' | 'full'): MarkPart[] {
  const c = 100;
  const ring = (r: number, w: number): MarkPart => ({ d: `${dot(c, c, r)}`, stroke: w });
  if (detail === 'small') return [ring(93, 9), { d: dotRingPath(c, c, 80, 16, 4.2) }, { d: sunPath(c, c, 68, 26) }];
  if (detail === 'medium') {
    const t = tangentRingPaths(c, c, 79, 14, 7.5);
    return [ring(95, 5), { d: t.ring, stroke: 2.6 }, { d: t.dots }, ring(66, 2.6), { d: sunPath(c, c, 56, 20) }];
  }
  const t = tangentRingPaths(c, c, 62.5, 22, 3.6);
  return [
    ring(97, 2.6), { d: dotRingPath(c, c, 91, 64, 1.2) }, { d: birdRingPath(c, c, 80, 18, 17) }, ring(71, 1.3),
    { d: t.ring, stroke: 1 }, { d: t.dots }, ring(54.5, 1.3), { d: sunPath(c, c, 46, 16) },
  ];
}
/** The mark as SVG markup (for static files and scripts). */
export const drumMarkSvg = (detail: 'small' | 'medium' | 'full', color: string) =>
  drumMark(detail).map((p) => (p.stroke ? `<path d="${p.d}" fill="none" stroke="${color}" stroke-width="${p.stroke}" stroke-linejoin="round"/>` : `<path d="${p.d}" fill="${color}"/>`)).join('');
