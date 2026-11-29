import type { ThemeSynthesis } from '@laso/readings';
import type { Theme, SystemId } from '@laso/readings/vocab';
import { bandPath, polar } from './drum';
import { DrumSun } from './DrumMark';
import { RING_ORDER, SYSTEM_META } from '../services/systems';
import { echo, echoOpacity } from '../services/synthesis';

export const THEME_SHORT: Record<Theme, string> = {
  core: 'Cốt lõi', emotion: 'Cảm xúc', mind: 'Tư duy', career: 'Sự nghiệp', money: 'Tiền bạc',
  relationships: 'Tình cảm', family: 'Gia đình', growth: 'Bài học', now: 'Hiện tại',
};

const C = 360, R_IN = 100, R_OUT = 296, R_LABEL = 324;
const RING_W = (R_OUT - R_IN) / RING_ORDER.length;
/** Ring radii for a system (outermost = first in RING_ORDER). */
export const ringOf = (s: SystemId) => {
  const i = RING_ORDER.indexOf(s);
  return { r1: R_OUT - i * RING_W, r0: R_OUT - (i + 1) * RING_W };
};

interface Props { themes: ThemeSynthesis[]; selected: Theme; onSelect: (t: Theme) => void; centre: string; centreSub: string; showLabels: boolean }

/** Tổng hợp as a Đông Sơn drum face: five system rings × nine theme sectors around one sun. */
export function DrumFace({ themes, selected, onSelect, centre, centreSub, showLabels }: Props) {
  const step = 360 / themes.length;
  return (
    <svg className="chart-svg" viewBox="0 0 720 720" role="group" aria-label="Mặt trống: năm hệ thống theo chín chủ đề">
      <circle cx={C} cy={C} r={352} fill="var(--surface)" stroke="var(--line)" className="hair" />
      {themes.map((t, i) => {
        const a0 = i * step, a1 = a0 + step, mid = a0 + step / 2;
        const on = t.theme === selected;
        const marks = t.convergent.length + t.divergent.length;
        const lp = polar(C, C, R_LABEL, mid);
        return (
          <g key={t.theme} role="button" tabIndex={0} aria-pressed={on} style={{ cursor: 'pointer' }}
            aria-label={`${t.title}: ${Object.keys(t.bySystem).length} hệ thống${t.convergent.length ? `, ${t.convergent.length} điểm cùng hướng` : ''}${t.divergent.length ? `, ${t.divergent.length} điểm trái ngược` : ''}`}
            onClick={() => onSelect(t.theme)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(t.theme); } }}>
            <path d={bandPath(C, C, R_OUT, 352, a0, a1)} fill={on ? 'var(--bronze-soft)' : 'transparent'} />
            <g>
            {RING_ORDER.map((s) => {
              const { r0, r1 } = ringOf(s);
              // Shade by agreement: full when 3+ systems share a trait here, half for 2, faint when it says this alone.
              return <path key={s} d={bandPath(C, C, r0, r1, a0, a1)} fill={SYSTEM_META[s].color} fillOpacity={echoOpacity(echo(t, s))} />;
            })}
            {t.convergent.map((c, k) => {
              const ang = a0 + (step * (k + 1)) / (marks + 1);
              const p0 = polar(C, C, R_IN, ang), p1 = polar(C, C, R_OUT, ang);
              return (
                <g key={c.label}>
                  <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="var(--bronze)" strokeWidth={2.5} />
                  {c.systems.map((s) => { const { r0, r1 } = ringOf(s); const p = polar(C, C, (r0 + r1) / 2, ang); return <circle key={s} cx={p.x} cy={p.y} r={5} fill="var(--bronze)" stroke="var(--surface)" strokeWidth={1.5} />; })}
                </g>
              );
            })}
            {/* Opposite views: a thin ink radius with hollow dots on the systems on either side. */}
            {t.divergent.map((d, k) => {
              const ang = a0 + (step * (t.convergent.length + k + 1)) / (marks + 1);
              const p0 = polar(C, C, R_IN, ang), p1 = polar(C, C, R_OUT, ang);
              return (
                <g key={d.a.label + d.b.label}>
                  <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="var(--ink)" strokeWidth={1.5} />
                  {[...d.a.systems, ...d.b.systems].map((s) => { const { r0, r1 } = ringOf(s); const p = polar(C, C, (r0 + r1) / 2, ang); return <circle key={s} cx={p.x} cy={p.y} r={5} fill="var(--surface)" stroke="var(--ink)" strokeWidth={2} />; })}
                </g>
              );
            })}
            </g>
            {/* no dimming: the shading itself carries meaning; the selected theme is marked by its rim */}
            {/* Labels follow the outer circle, like the zodiac signs on the wheel; flipped on the lower half. */}
            <text x={lp.x} y={lp.y} transform={`rotate(${(mid > 90 && mid < 270 ? mid + 180 : mid).toFixed(2)} ${lp.x.toFixed(2)} ${lp.y.toFixed(2)})`} textAnchor="middle" dominantBaseline="middle" className="svg-text drum-label" fontWeight={on ? 700 : 500} style={{ fill: on ? 'var(--ink)' : 'var(--muted)' }}>{THEME_SHORT[t.theme]}{t.convergent.length > 0 && <tspan className="drum-count" fontWeight={700} style={{ fill: 'var(--bronze)' }}>{` · ${t.convergent.length}`}</tspan>}</text>
            <path d={bandPath(C, C, R_IN, 352, a0, a1)} fill="none" className="focus-ring" stroke="transparent" />
          </g>
        );
      })}
      {/* hairline grid: ring borders and sector spokes */}
      {RING_ORDER.map((s) => <circle key={s} cx={C} cy={C} r={ringOf(s).r1} stroke="var(--surface)" className="hair" />)}
      {themes.map((_, i) => { const p0 = polar(C, C, R_IN, i * step), p1 = polar(C, C, 352, i * step); return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="var(--surface)" strokeWidth={2} />; })}
      {showLabels && RING_ORDER.map((s) => { const { r0, r1 } = ringOf(s); const p = polar(C, C, (r0 + r1) / 2, 0); return <text key={s} x={p.x + 4} y={p.y} dominantBaseline="middle" fontSize={11} className="svg-text" fill="var(--surface)" fontWeight={600}>{SYSTEM_META[s].label}</text>; })}
      <circle cx={C} cy={C} r={R_IN} fill="var(--shell)" />
      {/* Ngọc Lũ centre, kept simple: one ring and the 14-ray star */}
      <circle cx={C} cy={C} r={90} fill="none" stroke="var(--sun)" strokeWidth={1.2} />
      <DrumSun cx={C} cy={C} rOut={80} rIn={50} />
      <circle cx={C} cy={C} r={48} fill="var(--shell)" />
      <text x={C} y={C - 2} textAnchor="middle" fontWeight={700} className="svg-text drum-centre" style={{ fill: 'var(--shell-ink)' }}>{centre}</text>
      <text x={C} y={C + 18} textAnchor="middle" className="svg-text drum-centre-sub" style={{ fill: 'var(--shell-muted)' }}>{centreSub}</text>
    </svg>
  );
}
