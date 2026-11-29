import type { NumerologyResult } from '@laso/engines/numerology';
import type { MatrixResult } from '@laso/engines/matrix';
import { polar } from './drum';
import { DrumSun } from './DrumMark';

/** Core numbers on a drum: Đường đời at the sun, the others around it. */
export function NumberDrum({ r, selected, onSelect }: { r: NumerologyResult; selected: string; onSelect: (k: string) => void }) {
  const C = 300;
  const ring: [string, string, string][] = [
    ['expression', 'Sứ mệnh', r.expression.display], ['personality', 'Nhân cách', r.personality.display], ['soulUrge', 'Linh hồn', r.soulUrge.display],
    ['attitude', 'Thái độ', r.attitude.display], ['birthday', 'Ngày sinh', r.birthday.display], ['maturity', 'Trưởng thành', r.maturity.display],
    ['personalYear', 'Năm cá nhân', r.personalYear.display],
  ];
  return (
    <svg className="chart-svg" viewBox="0 0 600 600" role="group" aria-label="Các chỉ số thần số học" style={{ maxWidth: 600 }}>
      <circle cx={C} cy={C} r={290} fill="var(--surface)" stroke="var(--line)" className="hair" />
      <circle cx={C} cy={C} r={210} fill="none" stroke="var(--line)" className="hair" />
      {ring.map(([k, label, v], i) => {
        const p = polar(C, C, 210, (i * 360) / ring.length), on = selected === k;
        return (
          <g key={k} role="button" tabIndex={0} aria-pressed={on} className={`num-node${on ? ' on' : ''}`}
            onClick={() => onSelect(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(k); } }}>
            <title>{`${label} ${v}: bấm để xem luận giải`}</title>
            <circle cx={p.x} cy={p.y} r={54} className="num-disc" />
            <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={v.length > 2 ? 25 : 32} fontWeight={700} className="svg-text">{v}</text>
            <text x={p.x} y={p.y + 26} textAnchor="middle" fontSize={11.5} className="svg-text" style={{ fill: 'var(--muted)' }}>{label}</text>
          </g>
        );
      })}
      <g role="button" tabIndex={0} aria-pressed={selected === 'lifePath'} className={`num-centre${selected === 'lifePath' ? ' on' : ''}`}
        onClick={() => onSelect('lifePath')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect('lifePath'); } }}>
        <title>{`Đường đời ${r.lifePath.display}: bấm để xem luận giải`}</title>
        <circle cx={C} cy={C} r={112} className="num-ring" />
        <circle cx={C} cy={C} r={104} fill="var(--shell)" />
        <DrumSun cx={C} cy={C} rOut={100} rIn={68} />
        <circle cx={C} cy={C} r={66} fill="var(--shell)" />
        <text x={C} y={C + 12} textAnchor="middle" fontSize={r.lifePath.display.length > 2 ? 36 : 50} fontWeight={700} className="svg-text" style={{ fill: 'var(--shell-ink)' }}>{r.lifePath.display}</text>
        <text x={C} y={C + 34} textAnchor="middle" fontSize={11} className="svg-text" style={{ fill: 'var(--shell-muted)' }}>Đường đời</text>
      </g>
    </svg>
  );
}

/** Pythagoras 3×3 birth chart (3-6-9 / 2-5-8 / 1-4-7), arrows listed below it. */
/** Lo Shu grid (3 6 9 / 2 5 8 / 1 4 7) for one chart: the birth date, the name, or both combined. */
export function BirthGrid({ chart, label, source }: { chart: Record<string, number>; label: string; source: string }) {
  const rows = [[3, 6, 9], [2, 5, 8], [1, 4, 7]];
  return (
    <>
      <div className="bgrid" role="table" aria-label={label}>
        {rows.map((row, i) => <div role="row" key={i} className="bgrid-row">{row.map((n) => {
          const c = chart[n] ?? 0;
          // Up to four repeats are written out (5555); more become 5×7 so the cell stays readable.
          const text = c > 4 ? `${n}×${c}` : String(n).repeat(c);
          return <div role="cell" key={n} className={c ? (text.length > 3 ? 'has long' : 'has') : ''} aria-label={`Số ${n}: ${c} lần`}>{c ? text : n}</div>;
        })}</div>)}
      </div>
      <p className="bgrid-key" aria-hidden="true"><span><i className="k-has" />có trong {source}</span><span><i className="k-none" />còn thiếu</span></p>
    </>
  );
}

/** Ma Trận Định Mệnh, laid out like the standard chart: the octagon of the main square (A B C D) and the
 *  ancestral square (F G H I), the points on each arm, the ancestral lines, the love/money diagonal, and
 *  the age cycle around the edge (0 years at A, counting clockwise in 10-year sides). */
export function MatrixStar({ r, showAges }: { r: MatrixResult; showAges: boolean }) {
  // R sized so the age ring sits just inside the outer disc (r 352): no empty band around the figure.
  const C = 360, R = 275;
  const at = (deg: number, f = 1) => polar(C, C, R * f, deg);
  const xy = (p: { x: number; y: number }) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  const OCT: [number, number][] = [[270, r.A.value], [315, r.F.value], [0, r.B.value], [45, r.G.value], [90, r.C.value], [135, r.H.value], [180, r.D.value], [225, r.I.value]];
  const a = r.arms, g = r.ancestors;
  const dot = (p: { x: number; y: number }, v: number, rad: number, stroke: string, size = 14, key?: string) => (
    <g key={key}>
      <circle cx={p.x} cy={p.y} r={rad} fill="var(--surface)" stroke={stroke} strokeWidth={1.4} />
      <text x={p.x} y={p.y + size * 0.36} textAnchor="middle" fontSize={size} fontWeight={650} className="svg-text">{v}</text>
    </g>
  );
  // arms: [angle, fraction of R, point]
  const arm: [number, number, { value: number }][] = [
    [270, 0.8, a.a2], [270, 0.66, a.a1], [270, 0.38, a.a3], [0, 0.8, a.b2], [0, 0.66, a.b1], [0, 0.38, a.b3],
    [90, 0.8, a.c2], [90, 0.66, a.c1], [180, 0.8, a.d2], [180, 0.66, a.d1],
  ];
  const anc: [number, { value: number }, { value: number }][] = [[315, g.F1, g.F2], [45, g.G1, g.G2], [135, g.H1, g.H2], [225, g.I1, g.I2]];
  const d1 = at(180, 0.66), c1 = at(90, 0.66);
  // a point on the love/money diagonal; `off` moves it toward the centre side
  const along = (t: number, off = 0) => ({ x: d1.x + (c1.x - d1.x) * t - off * 0.7071, y: d1.y + (c1.y - d1.y) * t - off * 0.7071 });
  const lines: [number, string][] = [[315, 'dòng nam'], [135, ''], [45, 'dòng nữ'], [225, '']];
  return (
    <svg className="chart-svg" viewBox="0 0 720 720" role="img" style={{ maxWidth: 760 }}
      aria-label={`Ma Trận Định Mệnh: trung tâm ${r.E.value}, A ${r.A.value}, B ${r.B.value}, C ${r.C.value}, D ${r.D.value}`}>
      <circle cx={C} cy={C} r={352} fill="var(--surface)" stroke="var(--line)" className="hair" />
      {/* frame: octagon (age ring), main square, ancestral square, axes */}
      <polygon points={OCT.map(([d]) => xy(at(d))).join(' ')} fill="none" stroke="var(--line-strong)" />
      <polygon points={[270, 0, 90, 180].map((d) => xy(at(d))).join(' ')} fill="none" stroke="var(--sys-matrix)" strokeWidth={1.6} />
      <polygon points={[315, 45, 135, 225].map((d) => xy(at(d))).join(' ')} fill="none" stroke="var(--line-strong)" strokeWidth={1.2} />
      {[[270, 90], [0, 180]].map(([p, q]) => { const u = at(p!), w = at(q!); return <line key={p} x1={u.x} y1={u.y} x2={w.x} y2={w.y} stroke="var(--line)" />; })}
      {/* ancestral (generation) lines from the centre: solid = dòng nam (F–H), dashed = dòng nữ (G–I) */}
      {lines.map(([d, label]) => {
        const u = at(d, 0.2), w = at(d, 0.64), mid = at(d, 0.43), male = d === 315 || d === 135;
        return (
          <g key={d}>
            <line x1={u.x} y1={u.y} x2={w.x} y2={w.y} stroke="var(--muted)" strokeDasharray={male ? undefined : '5 4'} strokeWidth={1.2} />
            {label && <text x={mid.x} y={mid.y} transform={`rotate(${d === 315 ? 45 : -45} ${mid.x} ${mid.y})`} dy={-6} textAnchor="middle" fontSize={12.5} className="svg-text" style={{ fill: 'var(--muted)' }}>{label}</text>}
          </g>
        );
      })}
      {/* karmic tail: the three points of the D arm (D+E, D+(D+E), D) run down from here. The label sits left of the
          axis just above D+E, the one spot that the main square, the ancestral lines and the love/money line all miss. */}
      {(() => { const m = at(180, 0.53); return <text x={m.x - 10} y={m.y + 5} textAnchor="end" fontSize={13} fontWeight={700} className="svg-text" style={{ fill: 'var(--sys-matrix)' }}>đuôi nghiệp ↓</text>; })()}
      {/* love / money diagonal from D+E to C+E */}
      <line x1={d1.x} y1={d1.y} x2={c1.x} y2={c1.y} stroke="var(--bronze)" strokeDasharray="5 4" />
      {dot(along(0.25), r.love.present.value, 17, 'var(--bronze)', 15)}
      {dot(along(0.5), r.money.block.value, 17, 'var(--bronze)', 15)}
      {dot(along(0.75), r.money.growth.value, 17, 'var(--bronze)', 15)}
      <text {...along(0.36, 33)} textAnchor="middle" fontSize={22} style={{ fill: 'var(--bronze)' }} aria-hidden="true">♥</text>
      <text {...along(0.66, 33)} textAnchor="middle" fontSize={22} fontWeight={700} style={{ fill: 'var(--bronze)' }} aria-hidden="true">$</text>
      {/* age cycle on the octagon */}
      {showAges && OCT.map(([deg], i) => {
        const v0 = at(deg), v1 = at(OCT[(i + 1) % 8]![0]), mx = (v0.x + v1.x) / 2, my = (v0.y + v1.y) / 2;
        const len = Math.hypot(mx - C, my - C), nx = (mx - C) / len, ny = (my - C) / len;
        const lab = polar(C, C, R + 52, deg);
        return (
          <g key={deg}>
            <text x={lab.x} y={lab.y + 4} transform={deg === 270 ? `rotate(-90 ${lab.x} ${lab.y})` : deg === 90 ? `rotate(90 ${lab.x} ${lab.y})` : undefined} textAnchor="middle" fontSize={12.5} fontWeight={600} className="svg-text" style={{ fill: 'var(--muted)' }}>{i * 10} tuổi</text>
            {[1, 2, 3, 4, 5, 6, 7].map((k) => {
              const t = k / 8, px = v0.x + (v1.x - v0.x) * t, py = v0.y + (v1.y - v0.y) * t;
              const val = r.ageCycle[i * 8 + k]!.value, major = k === 4;
              return (
                <g key={k}>
                  <circle cx={px} cy={py} r={major ? 3.2 : 1.8} fill="var(--line-strong)" />
                  <text x={px + nx * 25} y={py + ny * 25 + 4.5} textAnchor="middle" fontSize={major ? 13.5 : 12} fontWeight={major ? 700 : 500} className="svg-text">{val}</text>
                  {major && <text x={px - nx * 14} y={py - ny * 14 + 3.5} textAnchor="middle" fontSize={10} className="svg-text" style={{ fill: 'var(--muted)' }}>{i * 10 + 5}</text>}
                </g>
              );
            })}
          </g>
        );
      })}
      {/* points on the arms, ancestral points, the two points beside the centre */}
      {arm.map(([d, f, p], i) => dot(at(d, f), p.value, f === 0.38 ? 17 : 19, 'var(--sys-matrix)', 16, `arm${i}`))}
      {anc.map(([d, x1, x2]) => <g key={d}>{dot(at(d, 0.7), x1.value, 17, 'var(--line-strong)', 15)}{dot(at(d, 0.83), x2.value, 18, 'var(--line-strong)', 15)}</g>)}
      {dot(at(90, 0.27), r.nearCentre[0].value, 17, 'var(--line-strong)', 15)}
      {dot(at(90, 0.39), r.nearCentre[1].value, 17, 'var(--line-strong)', 15)}
      {/* main points and corners */}
      {OCT.map(([d, v], i) => {
        const p = at(d), main = i % 2 === 0;
        return (
          <g key={d}>
            <circle cx={p.x} cy={p.y} r={main ? 29 : 25} fill="var(--surface)" stroke={main ? 'var(--sys-matrix)' : 'var(--line-strong)'} strokeWidth={main ? 2.6 : 1.5} />
            <text x={p.x} y={p.y + (main ? 8 : 6.5)} textAnchor="middle" fontSize={main ? 24 : 19} fontWeight={700} className="svg-text">{v}</text>
          </g>
        );
      })}
      <circle cx={C} cy={C} r={55} fill="var(--shell)" />
      <DrumSun cx={C} cy={C} rOut={52} rIn={32} />
      <circle cx={C} cy={C} r={31} fill="var(--shell)" />
      <text x={C} y={C + 10} textAnchor="middle" fontSize={28} fontWeight={700} className="svg-text" style={{ fill: 'var(--shell-ink)' }}>{r.E.value}</text>
    </svg>
  );
}
