import type { NumerologyResult } from '@laso/engines/numerology';
import type { MatrixResult } from '@laso/engines/matrix';
import { polar } from './drum';
import { DrumSun } from './DrumMark';

/** Core numbers on a drum: Đường đời at the sun, the others around it. */
export function NumberDrum({ r, selected, onSelect }: { r: NumerologyResult; selected: string; onSelect: (k: string) => void }) {
  const C = 300;
  const ring: [string, string, number][] = [
    ['soulUrge', 'Linh hồn', r.soulUrge.value], ['expression', 'Sứ mệnh', r.expression.value], ['personality', 'Nhân cách', r.personality.value],
    ['birthday', 'Ngày sinh', r.birthday.value], ['maturity', 'Trưởng thành', r.maturity.value], ['personalYear', 'Năm cá nhân', r.personalYear.value],
  ];
  return (
    <svg className="chart-svg" viewBox="0 0 600 600" role="group" aria-label="Các chỉ số thần số học" style={{ maxWidth: 600 }}>
      <circle cx={C} cy={C} r={290} fill="var(--surface)" stroke="var(--line)" className="hair" />
      <circle cx={C} cy={C} r={206} fill="none" stroke="var(--line)" className="hair" />
      {ring.map(([k, label, v], i) => {
        const p = polar(C, C, 206, i * 60), on = selected === k;
        return (
          <g key={k} role="button" tabIndex={0} aria-pressed={on} style={{ cursor: 'pointer' }} className={selected !== 'lifePath' && !on ? 'dim' : ''}
            onClick={() => onSelect(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(k); } }}>
            <circle cx={p.x} cy={p.y} r={58} fill={on ? 'var(--bronze-soft)' : 'var(--surface)'} stroke={on ? 'var(--bronze)' : 'var(--sys-numerology)'} strokeWidth={on ? 2 : 1} />
            <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={34} fontWeight={700} className="svg-text">{v}</text>
            <text x={p.x} y={p.y + 26} textAnchor="middle" fontSize={11.5} className="svg-text" style={{ fill: 'var(--muted)' }}>{label}</text>
          </g>
        );
      })}
      <g role="button" tabIndex={0} aria-pressed={selected === 'lifePath'} style={{ cursor: 'pointer' }}
        onClick={() => onSelect('lifePath')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect('lifePath'); } }}>
        <circle cx={C} cy={C} r={104} fill="var(--shell)" />
        <DrumSun cx={C} cy={C} rOut={98} rIn={62} />
        <circle cx={C} cy={C} r={60} fill="var(--shell)" />
        <text x={C} y={C + 12} textAnchor="middle" fontSize={50} fontWeight={700} className="svg-text" style={{ fill: 'var(--shell-ink)' }}>{r.lifePath.value}</text>
        <text x={C} y={C + 34} textAnchor="middle" fontSize={11} className="svg-text" style={{ fill: 'var(--shell-muted)' }}>Đường đời</text>
      </g>
    </svg>
  );
}

/** Pythagoras 3×3 birth chart (3-6-9 / 2-5-8 / 1-4-7), arrows listed below it. */
export function BirthGrid({ r }: { r: NumerologyResult }) {
  const rows = [[3, 6, 9], [2, 5, 8], [1, 4, 7]];
  return (
    <div className="bgrid" role="table" aria-label="Biểu đồ ngày sinh">
      {rows.map((row, i) => <div role="row" key={i} className="bgrid-row">{row.map((n) => {
        const c = r.chart[n] ?? 0;
        return <div role="cell" key={n} className={c ? 'has' : ''} aria-label={`Số ${n}: ${c} lần`}>{c ? String(n).repeat(c) : <span className="hint">{n}</span>}</div>;
      })}</div>)}
    </div>
  );
}

/** Ma trận: the octagram of the main square (A B C D) and the ancestral square (F G H I) around E. */
export function MatrixStar({ r, showConstruction }: { r: MatrixResult; showConstruction: boolean }) {
  const C = 300, R = 230;
  const pts: [string, number, number, string][] = [
    ['A', 270, r.A.value, 'Ngày'], ['B', 0, r.B.value, 'Tháng'], ['C', 90, r.C.value, 'Năm'], ['D', 180, r.D.value, 'Đáy'],
    ['F', 315, r.F.value, ''], ['G', 45, r.G.value, ''], ['H', 135, r.H.value, ''], ['I', 225, r.I.value, ''],
  ];
  const at = (deg: number, rad = R) => polar(C, C, rad, deg);
  const poly = (degs: number[]) => degs.map((d) => { const p = at(d); return `${p.x},${p.y}`; }).join(' ');
  const tail = [r.karmicTail[0], r.karmicTail[1], r.karmicTail[2]];
  return (
    <svg className="chart-svg" viewBox="0 0 600 600" role="img" aria-label={`Ma Trận Định Mệnh: trung tâm ${r.E.value}, A ${r.A.value}, B ${r.B.value}, C ${r.C.value}, D ${r.D.value}`} style={{ maxWidth: 600 }}>
      <circle cx={C} cy={C} r={290} fill="var(--surface)" stroke="var(--line)" className="hair" />
      <polygon points={poly([270, 0, 90, 180])} fill="none" stroke="var(--sys-matrix)" strokeWidth={1.5} />
      <polygon points={poly([315, 45, 135, 225])} fill="none" stroke="var(--line-strong)" />
      {showConstruction && pts.slice(0, 4).map(([k, d]) => { const p = at(d); return <line key={k} x1={p.x} y1={p.y} x2={C} y2={C} stroke="var(--bronze)" strokeDasharray="4 4" />; })}
      {pts.map(([k, d, v, label]) => {
        const p = at(d), main = k <= 'D';
        return (
          <g key={k}>
            <circle cx={p.x} cy={p.y} r={main ? 30 : 24} fill="var(--surface)" stroke={main ? 'var(--sys-matrix)' : 'var(--line-strong)'} strokeWidth={main ? 2 : 1} />
            <text x={p.x} y={p.y + 7} textAnchor="middle" fontSize={main ? 22 : 17} fontWeight={700} className="svg-text">{v}</text>
            {label && <text x={p.x} y={p.y + (d === 0 ? -40 : 48)} textAnchor="middle" fontSize={11.5} className="svg-text" style={{ fill: 'var(--muted)' }}>{label}</text>}
          </g>
        );
      })}
      {tail.map((t, i) => { const p = at(180, 175 - i * 42); return <g key={i}><circle cx={p.x} cy={p.y} r={16} fill="var(--surface)" stroke="var(--sys-matrix)" strokeDasharray="3 2" /><text x={p.x} y={p.y + 5} textAnchor="middle" fontSize={13} fontWeight={600} className="svg-text">{t.value}</text></g>; })}
      <circle cx={C} cy={C} r={64} fill="var(--shell)" />
      <DrumSun cx={C} cy={C} rOut={60} rIn={34} />
      <circle cx={C} cy={C} r={32} fill="var(--shell)" />
      <text x={C} y={C + 9} textAnchor="middle" fontSize={26} fontWeight={700} className="svg-text" style={{ fill: 'var(--shell-ink)' }}>{r.E.value}</text>
    </svg>
  );
}
