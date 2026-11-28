// Geometry shared by every chart: the Đông Sơn sun at the centre and concentric ring sectors.
export const TAU = Math.PI * 2;

/** Point at angle `deg` (0° = 12 o'clock, clockwise) and radius r. */
export const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
};

/** The drum's central star: `rays` sharp points between radii rIn and rOut. */
export function sunPath(cx: number, cy: number, rOut: number, rIn: number, rays = 12) {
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
