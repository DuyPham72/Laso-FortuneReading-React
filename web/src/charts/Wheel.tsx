import type { WesternResult } from '@laso/engines/western';
import { bandPath, polar } from './drum';
import { DrumSun } from './DrumMark';

const C = 360;
const SIGN_SHORT = ['Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'];
export const ELEMENT_FILL = ['var(--sys-bazi)', 'var(--sys-numerology)', 'var(--sys-western)', 'var(--sys-tuvi)']; // lửa, đất, khí, nước
export const ELEMENT_NAME = ['Lửa', 'Đất', 'Khí', 'Nước'];
export const PLANET_SHORT: Record<string, string> = {
  Sun: 'Mặt Trời', Moon: 'Mặt Trăng', Mercury: 'Thủy', Venus: 'Kim', Mars: 'Hỏa', Jupiter: 'Mộc', Saturn: 'Thổ',
  Uranus: 'Th.Vương', Neptune: 'H.Vương', Pluto: 'D.Vương', TrueNode: 'Bắc GĐ', MeanNode: 'Bắc GĐ', MeanLilith: 'Lilith',
};
const HARMONY = new Set(['trine', 'sextile']), TENSION = new Set(['square', 'opposition', 'quincunx']);

interface Props { chart: WesternResult; selected: string | null; onSelect: (body: string | null) => void; showConstruction: boolean }

export function Wheel({ chart, selected, onSelect, showConstruction }: Props) {
  const asc = chart.angles?.asc ?? 0;
  const ang = (lon: number) => 270 - (lon - asc); // ASC at 9 o'clock, longitude counter-clockwise
  const shown = chart.positions.filter((p) => p.body !== 'MeanNode');
  // Labels: neighbours closer than 12° alternate between two rows so they never overlap.
  const sorted = [...shown].sort((a, b) => a.lon - b.lon);
  const labelRow = new Map<string, number>();
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1];
    const close = prev && p.lon - prev.lon < 12;
    labelRow.set(p.body, close ? 1 - (labelRow.get(prev.body) ?? 0) : 0);
  });
  const aspectPt = (lon: number) => polar(C, C, 196, ang(lon));
  const lonOf = (id: string) => id === 'ASC' ? chart.angles!.asc : id === 'MC' ? chart.angles!.mc : chart.positions.find((p) => p.body === id)!.lon;

  return (
    <svg className="chart-svg" viewBox="0 0 720 720" role="group" aria-label="Bản đồ sao: 12 cung hoàng đạo, cung nhà và hành tinh">
      <circle cx={C} cy={C} r={354} fill="var(--surface)" stroke="var(--line)" className="hair" />
      {SIGN_SHORT.map((name, s) => {
        const a0 = ang(s * 30 + 30), a1 = ang(s * 30), mid = ang(s * 30 + 15);
        const lp = polar(C, C, 333, mid);
        return (
          <g key={s}>
            <path d={bandPath(C, C, 312, 354, a0, a1)} fill={ELEMENT_FILL[s % 4]} fillOpacity={0.36} stroke="var(--line)" className="hair" />
            <text x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle" className="svg-text sign-label" fontWeight={500}>{name}</text>
          </g>
        );
      })}
      <circle cx={C} cy={C} r={312} stroke="var(--line-strong)" className="hair" />
      {chart.houses && chart.houses.cusps.map((cusp, i) => {
        const next = chart.houses!.cusps[(i + 1) % 12]!;
        const mid = cusp + (((next - cusp) % 360) + 360) % 360 / 2;
        const p0 = polar(C, C, 200, ang(cusp)), p1 = polar(C, C, 312, ang(cusp)), lp = polar(C, C, 207, ang(mid));
        const axis = i === 0 || i === 3 || i === 6 || i === 9;
        return (
          <g key={i}>
            <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={axis ? 'var(--ink)' : 'var(--line-strong)'} strokeWidth={axis ? 1.5 : 1} />
            <text x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle" fontSize={11} fill="var(--muted)" className="svg-text" style={{ fill: 'var(--muted)' }}>{i + 1}</text>
          </g>
        );
      })}
      <circle cx={C} cy={C} r={244} stroke="var(--line)" className="hair" />
      <circle cx={C} cy={C} r={200} stroke="var(--line-strong)" className="hair" />
      {/* aspects */}
      {chart.aspects.filter((a) => a.type !== 'conjunction').map((a, i) => {
        const p = aspectPt(lonOf(a.a)), q = aspectPt(lonOf(a.b));
        const involved = !selected || a.a === selected || a.b === selected;
        const color = HARMONY.has(a.type) ? 'var(--sys-tuvi)' : TENSION.has(a.type) ? 'var(--sys-bazi)' : 'var(--line-strong)';
        return <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={color} strokeWidth={involved && selected ? 2 : 1} opacity={involved ? 0.9 : 0.12} />;
      })}
      {/* planets */}
      {shown.map((p) => {
        const dotP = polar(C, C, 256, ang(p.lon)), tick0 = polar(C, C, 300, ang(p.lon)), tick1 = polar(C, C, 312, ang(p.lon));
        const lp = polar(C, C, labelRow.get(p.body) ? 226 : 286, ang(p.lon));
        const on = selected === p.body;
        const dim = selected !== null && !on;
        return (
          <g key={p.body} role="button" tabIndex={0} aria-pressed={on} className={dim ? 'dim' : ''} style={{ cursor: 'pointer' }}
            aria-label={`${PLANET_SHORT[p.body]}${p.retrograde && !p.body.includes('Node') ? ' ℞' : ''} (${p.name}): ${p.signName} ${Math.floor(p.degree)} độ${p.house ? `, nhà ${p.house}` : ''}${p.retrograde ? ', nghịch hành' : ''}`}
            onClick={() => onSelect(on ? null : p.body)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(on ? null : p.body); } }}>
            <line x1={tick0.x} y1={tick0.y} x2={tick1.x} y2={tick1.y} stroke="var(--sys-western)" strokeWidth={2} />
            <circle cx={dotP.x} cy={dotP.y} r={on ? 7 : 5.5} fill={on ? 'var(--bronze)' : 'var(--sys-western)'} />
            <circle cx={dotP.x} cy={dotP.y} r={11} fill="none" className="focus-ring" stroke="transparent" />
            <text x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle" fontWeight={on ? 700 : 500} className="svg-text wheel-label chart-label">{PLANET_SHORT[p.body]}{p.retrograde && !p.body.includes('Node') ? ' ℞' : ''}</text>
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
      <circle cx={C} cy={C} r={78} fill="var(--shell)" />
      <DrumSun cx={C} cy={C} rOut={70} rIn={27} />

    </svg>
  );
}
