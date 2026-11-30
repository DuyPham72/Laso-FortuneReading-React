import { t, sign, signName } from '../services/i18n';
import type { WesternResult } from '@laso/engines/western';
import { bandPath, polar } from './drum';

const C = 360;
const SIGN_SHORT = Array.from({ length: 12 }, (_, i) => sign(i));
export const ELEMENT_FILL = ['var(--wx-fire)', 'var(--wx-earth)', 'var(--wx-air)', 'var(--wx-water)']; // lửa, đất, khí (xanh lá), nước (xanh dương)
export const ELEMENT_NAME = [t('Lửa', 'Fire'), t('Đất', 'Earth'), t('Khí', 'Air'), t('Nước', 'Water')];
export const PLANET_SHORT: Record<string, string> = {
  Sun: t('Mặt Trời', 'Sun'), Moon: t('Mặt Trăng', 'Moon'), Mercury: t('Thủy', 'Mercury'), Venus: t('Kim', 'Venus'), Mars: t('Hỏa', 'Mars'), Jupiter: t('Mộc', 'Jupiter'), Saturn: t('Thổ', 'Saturn'),
  Uranus: t('Thiên Vương', 'Uranus'), Neptune: t('Hải Vương', 'Neptune'), Pluto: t('Diêm Vương', 'Pluto'), TrueNode: t('Bắc Giao Điểm', 'North Node'), MeanNode: t('Bắc Giao Điểm', 'North Node'), MeanLilith: 'Lilith',
};
export const HARMONY = new Set(['trine', 'sextile']), TENSION = new Set(['square', 'opposition', 'quincunx']);
/** Planet glyphs, forced to text presentation (U+FE0E) so phones do not draw ♀ ♂ as emoji. */
export const GLYPH: Record<string, string> = {
  Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀︎', Mars: '♂︎', Jupiter: '♃', Saturn: '♄', Uranus: '♅', Neptune: '♆', Pluto: '♇',
  TrueNode: '☊', MeanNode: '☊', MeanLilith: '⚸', ASC: 'ASC', MC: 'MC',
};
export const degMin = (lon: number) => { const d = lon % 30, deg = Math.floor(d), min = Math.floor((d - deg) * 60); return `${deg}°${String(min).padStart(2, '0')}′`; };

interface Props { chart: WesternResult; selected: string | null; onSelect: (body: string | null) => void; showConstruction: boolean; glyphs?: boolean }

export function Wheel({ chart, selected, onSelect, showConstruction, glyphs = false }: Props) {
  const asc = chart.angles?.asc ?? 0;
  const ang = (lon: number) => 270 - (lon - asc); // ASC at 9 o'clock, longitude counter-clockwise
  const shown = chart.positions.filter((p) => p.body !== 'MeanNode');
  // Labels: each tries spots near its planet (inner rings, small angle shifts) and takes the first whose
  // text box overlaps no label placed before it; a short leader line joins label and planet.
  // Plain names by default; practitioners can switch to glyph + degree in sign (☉ 0°16′).
  const labelText = (p: (typeof shown)[number]) => `${glyphs ? `${GLYPH[p.body]} ${degMin(p.lon)}` : PLANET_SHORT[p.body]}${p.retrograde && !p.body.includes('Node') ? ' ℞' : ''}`;
  const labelPos = placeLabels(shown.map((p) => ({ id: p.body, deg: ang(p.lon), text: labelText(p) })));
  const aspectPt = (lon: number) => polar(C, C, 196, ang(lon));
  const lonOf = (id: string) => id === 'ASC' ? chart.angles!.asc : id === 'MC' ? chart.angles!.mc : chart.positions.find((p) => p.body === id)!.lon;

  return (
    <svg className="chart-svg" viewBox="0 0 720 720" role="group" aria-label={t('Bản đồ sao: 12 cung hoàng đạo, cung nhà và hành tinh', 'Natal chart: the twelve signs, the houses and the planets')}>
      <circle cx={C} cy={C} r={354} fill="var(--surface)" stroke="var(--line)" className="hair" />
      {SIGN_SHORT.map((name, s) => {
        const a0 = ang(s * 30 + 30), a1 = ang(s * 30), mid = ang(s * 30 + 15);
        const lp = polar(C, C, 333, mid);
        // Follow the circle; flip on the lower half so the text is never upside down.
        const m = ((mid % 360) + 360) % 360, rot = m > 90 && m < 270 ? m + 180 : m;
        return (
          <g key={s}>
            <path d={bandPath(C, C, 312, 354, a0, a1)} fill={ELEMENT_FILL[s % 4]} fillOpacity={0.36} stroke="var(--line)" className="hair" />
            <text x={lp.x} y={lp.y} transform={`rotate(${rot.toFixed(2)} ${lp.x.toFixed(2)} ${lp.y.toFixed(2)})`} textAnchor="middle" dominantBaseline="middle" className="svg-text sign-label" fontWeight={500}>{name}</text>
          </g>
        );
      })}
      <circle cx={C} cy={C} r={312} stroke="var(--line-strong)" className="hair" />
      {chart.houses && chart.houses.cusps.map((cusp, i) => {
        const next = chart.houses!.cusps[(i + 1) % 12]!;
        const mid = cusp + (((next - cusp) % 360) + 360) % 360 / 2;
        const p0 = polar(C, C, 200, ang(cusp)), p1 = polar(C, C, 312, ang(cusp)), lp = polar(C, C, 214, ang(mid));
        const axis = i === 0 || i === 3 || i === 6 || i === 9;
        return (
          <g key={i}>
            <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={axis ? 'var(--ink)' : 'var(--line-strong)'} strokeWidth={axis ? 1.5 : 1} />
            <text x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle" fill="var(--muted)" className="svg-text house-num" style={{ fill: 'var(--muted)' }}>{i + 1}</text>
          </g>
        );
      })}
      <circle cx={C} cy={C} r={244} stroke="var(--line)" className="hair" />
      <circle cx={C} cy={C} r={200} stroke="var(--line-strong)" className="hair" />
      {/* aspects */}
      {chart.aspects.filter((a) => a.type !== 'conjunction').map((a, i) => {
        const p = aspectPt(lonOf(a.a)), q = aspectPt(lonOf(a.b));
        const involved = !selected || a.a === selected || a.b === selected;
        const color = HARMONY.has(a.type) ? 'var(--wx-air)' : TENSION.has(a.type) ? 'var(--wx-fire)' : 'var(--line-strong)';
        // Drawn thick (the chart is shown at about half size on phones) and solid enough to follow by eye.
        return <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={color} strokeWidth={involved && selected ? 3.5 : 2.2} strokeLinecap="round" opacity={selected ? (involved ? 0.95 : 0.1) : 0.7} />;
      })}
      {/* planets */}
      {shown.map((p) => {
        const dotP = polar(C, C, 294, ang(p.lon)), tick0 = polar(C, C, 304, ang(p.lon)), tick1 = polar(C, C, 312, ang(p.lon));
        const { x: lx, y: ly, anchor } = labelPos.get(p.body)!;
        const lp = { x: lx, y: ly }, lead0 = polar(C, C, 287, ang(p.lon));
        const lead1 = { x: anchor === 'end' ? lx + 3 : anchor === 'start' ? lx - 3 : lx, y: anchor === 'middle' ? ly + (ly < C ? -12 : 12) : ly };
        const on = selected === p.body;
        const dim = selected !== null && !on;
        return (
          <g key={p.body} role="button" tabIndex={0} aria-pressed={on} className={`wheel-pt${dim ? ' dim' : ''}`}
            aria-label={`${PLANET_SHORT[p.body]}${p.retrograde && !p.body.includes('Node') ? ' ℞' : ''}: ${signName(p.signName)} ${Math.floor(p.degree)}°${p.house ? `, ${t('nhà', 'house')} ${p.house}` : ''}${p.retrograde ? t(', nghịch hành', ', retrograde') : ''}`}
            onClick={() => onSelect(on ? null : p.body)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(on ? null : p.body); } }}>
            <line x1={tick0.x} y1={tick0.y} x2={tick1.x} y2={tick1.y} stroke="var(--wx-water)" strokeWidth={2} />
            <line x1={lead0.x} y1={lead0.y} x2={lead1.x} y2={lead1.y} stroke="var(--line-strong)" strokeWidth={1} />
            <circle cx={dotP.x} cy={dotP.y} r={on ? 7.5 : 6} fill={on ? 'var(--bronze)' : 'var(--wx-water)'} />
            <circle cx={dotP.x} cy={dotP.y} r={11} fill="none" className="focus-ring" stroke="transparent" />
            <text x={lp.x} y={lp.y} textAnchor={anchor} dominantBaseline="middle" fontWeight={on ? 700 : 500} className="svg-text wheel-label chart-label">{labelText(p)}</text>
          </g>
        );
      })}
      {showConstruction && chart.angles && (
        <g>
          {[['ASC', chart.angles.asc], ['MC', chart.angles.mc]].map(([k, v]) => {
            const p0 = polar(C, C, 0, ang(v as number)), p1 = polar(C, C, 354, ang(v as number)), lp = polar(C, C, 186, ang(v as number) + 6);
            return <g key={k as string}><line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="var(--bronze)" strokeDasharray="4 4" /><text x={lp.x} y={lp.y} fontSize={11} fontWeight={700} fill="var(--bronze)" className="svg-text" style={{ fill: 'var(--bronze)' }}>{k as string}</text></g>;
          })}
          {Array.from({ length: 36 }, (_, i) => { const a = polar(C, C, 312, ang(i * 10)), b = polar(C, C, 304, ang(i * 10)); return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--muted)" />; })}
        </g>
      )}

    </svg>
  );
}

// Label size used for collision boxes: the phone size (largest, in chart units; see .wheel-label).
const LABEL_FS = 21;
type Anchor = 'start' | 'middle' | 'end';
/** Greedy label placement: nearest free spot for each label, boxes estimated from text length. */
function placeLabels(items: { id: string; deg: number; text: string }[]) {
  const boxes: [number, number, number, number][] = [];
  const out = new Map<string, { x: number; y: number; anchor: Anchor }>();
  const box = (x: number, y: number, a: Anchor, w: number): [number, number, number, number] => {
    const x0 = a === 'end' ? x - w : a === 'start' ? x : x - w / 2;
    return [x0 - 3, y - LABEL_FS * 0.62, x0 + w + 3, y + LABEL_FS * 0.62];
  };
  const hit = (b: [number, number, number, number]) => boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  const sorted = [...items].sort((a, b) => a.deg - b.deg);
  for (const it of sorted) {
    const w = [...it.text].length * LABEL_FS * 0.56;
    let best: { x: number; y: number; anchor: Anchor; b: [number, number, number, number] } | null = null;
    search: for (const r of [270, 244, 218]) {
      for (const d of [0, 5, -5, 10, -10, 15, -15, 20, -20, 26, -26]) {
        const deg = it.deg + d, sx = Math.sin((deg * Math.PI) / 180);
        const anchor: Anchor = sx > 0.45 ? 'end' : sx < -0.45 ? 'start' : 'middle';
        const p = polar(C, C, anchor === 'middle' ? r - 8 : r, deg);
        const b = box(p.x, p.y, anchor, w);
        if (!hit(b)) { best = { ...p, anchor, b }; break search; }
      }
    }
    if (!best) { const p = polar(C, C, 244, it.deg); best = { ...p, anchor: 'middle', b: box(p.x, p.y, 'middle', w) }; }
    boxes.push(best.b);
    out.set(it.id, { x: best.x, y: best.y, anchor: best.anchor });
  }
  return out;
}
