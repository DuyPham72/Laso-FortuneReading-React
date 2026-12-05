import { t, LANG } from '../services/i18n';
import type React from 'react';
import type { NumerologyResult } from '@laso/engines/numerology';
import type { MatrixResult } from '@laso/engines/matrix';
import { polar } from './drum';
import { MATRIX_ZONES, ZONE_EN } from '@laso/readings/rules';

/** Core numbers on a drum: Đường đời at the sun, the others around it. */
export function NumberDrum({ r, selected, onSelect }: { r: NumerologyResult; selected: string; onSelect: (k: string) => void }) {
  const C = 300;
  const ring: [string, string, string][] = [
    ['expression', t('Sứ mệnh', 'Expression'), r.expression.display], ['personality', t('Nhân cách', 'Personality'), r.personality.display], ['soulUrge', t('Linh hồn', 'Soul urge'), r.soulUrge.display],
    ['attitude', t('Thái độ', 'Attitude'), r.attitude.display], ['birthday', t('Ngày sinh', 'Birthday'), r.birthday.display], ['maturity', t('Trưởng thành', 'Maturity'), r.maturity.display],
    ['personalYear', t('Năm cá nhân', 'Personal year'), r.personalYear.display],
  ];
  return (
    <svg className="chart-svg" viewBox="0 0 600 600" role="group" aria-label={t('Các chỉ số thần số học', 'Numerology numbers')} style={{ maxWidth: 600 }}>
      <circle cx={C} cy={C} r={290} fill="var(--surface)" stroke="var(--line)" className="hair" />
      <circle cx={C} cy={C} r={210} fill="none" stroke="var(--line)" className="hair" />
      {ring.map(([k, label, v], i) => {
        const p = polar(C, C, 210, (i * 360) / ring.length), on = selected === k;
        return (
          <g key={k} role="button" tabIndex={0} aria-pressed={on} className={`num-node${on ? ' on' : ''}`}
            onClick={() => onSelect(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(k); } }}>
            <title>{`${label} ${v}: ${t('bấm để xem luận giải', 'press for the reading')}`}</title>
            <circle cx={p.x} cy={p.y} r={54} className="num-disc" />
            <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={v.length > 2 ? 25 : 32} fontWeight={700} className="svg-text">{v}</text>
            <text x={p.x} y={p.y + 26} textAnchor="middle" fontSize={11.5} className="svg-text" style={{ fill: 'var(--muted)' }}>{label}</text>
          </g>
        );
      })}
      <g role="button" tabIndex={0} aria-pressed={selected === 'lifePath'} className={`num-node num-centre${selected === 'lifePath' ? ' on' : ''}`}
        onClick={() => onSelect('lifePath')} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect('lifePath'); } }}>
        <title>{`${t('Đường đời', 'Life path')} ${r.lifePath.display}: ${t('bấm để xem luận giải', 'press for the reading')}`}</title>
        <circle cx={C} cy={C} r={82} className="num-disc num-disc-main" />
        <text x={C} y={C + 12} textAnchor="middle" fontSize={r.lifePath.display.length > 2 ? 40 : 52} fontWeight={700} className="svg-text">{r.lifePath.display}</text>
        <text x={C} y={C + 38} textAnchor="middle" fontSize={13} className="svg-text" style={{ fill: 'var(--muted)' }}>{t('Đường đời', 'Life path')}</text>
      </g>
    </svg>
  );
}

/** Pythagoras 3×3 birth chart (3-6-9 / 2-5-8 / 1-4-7), arrows listed below it. */
/** Lo Shu grid (3 6 9 / 2 5 8 / 1 4 7) for one chart: the birth date, the name, or both combined. */
/** With `onPick`, every cell is a button: hover lights it, the chosen one stays lit (its number and the arrows through it). */
export function BirthGrid({ chart, label, source, selected = null, onPick }: { chart: Record<string, number>; label: string; source: string; selected?: number | null; onPick?: (d: number) => void }) {
  const rows = [[3, 6, 9], [2, 5, 8], [1, 4, 7]];
  return (
    <>
      <div className="bgrid" role="table" aria-label={label}>
        {rows.map((row, i) => <div role="row" key={i} className="bgrid-row">{row.map((n) => {
          const c = chart[n] ?? 0;
          // Up to four repeats are written out (5555); more become 5×7 so the cell stays readable.
          const text = c > 4 ? `${n}×${c}` : String(n).repeat(c);
          const cls = `${c ? (text.length > 3 ? 'has long' : 'has') : ''}${onPick ? ' pick' : ''}${selected === n ? ' on' : ''}`;
          const act = onPick ? { tabIndex: 0, 'aria-pressed': selected === n, onClick: () => onPick(n), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(n); } } } : {};
          return <div role={onPick ? 'button' : 'cell'} key={n} className={cls} aria-label={t(`Số ${n}: ${c} lần`, `Number ${n}: ${c} times`)} {...act}>{c ? text : n}</div>;
        })}</div>)}
      </div>
      <p className="bgrid-key" aria-hidden="true"><span><i className="k-has" />{t('có trong', 'in the')} {source}</span><span><i className="k-none" />{t('còn thiếu', 'missing')}</span></p>
    </>
  );
}

type Pt = { x: number; y: number };
/** A rectangle of half-width `h` around the segment u–w (a hit area along an arm or a line). */
const band = (u: Pt, w: Pt, h: number): Pt[] => {
  const dx = w.x - u.x, dy = w.y - u.y, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * h, ny = (dx / l) * h;
  return [{ x: u.x + nx, y: u.y + ny }, { x: w.x + nx, y: w.y + ny }, { x: w.x - nx, y: w.y - ny }, { x: u.x - nx, y: u.y - ny }];
};
/** The segments each zone or line covers: the four arms from their inner point to the corner, the two halves of the
 *  diagonal, the two outer ends of each generation line. `hit` trims the diagonal so its bands leave the arm points
 *  to the arms. */
const ZONE_SEG: Record<string, (at: (d: number, f?: number) => Pt, along: (t: number, off?: number) => Pt, hit?: boolean) => [Pt, Pt][]> = {
  'chan-dung': (at) => [[at(270, 0.6), at(270, 1.04)]], 'tai-nang': (at) => [[at(0, 0.6), at(0, 1.04)]],
  'vat-chat': (at) => [[at(90, 0.6), at(90, 1.04)]], 'duoi-nghiep': (at) => [[at(180, 0.6), at(180, 1.04)]],
  'tai-chinh': (_, along, hit) => [[along(hit ? 0.54 : 0.5), along(hit ? 0.88 : 1)]],
  'tinh-duyen': (_, along, hit) => [[along(hit ? 0.12 : 0), along(hit ? 0.46 : 0.5)]],
  'dong-nam': (at) => [[at(315, 0.6), at(315, 1.04)], [at(135, 0.6), at(135, 1.04)]],
  'dong-nu': (at) => [[at(45, 0.6), at(45, 1.04)], [at(225, 0.6), at(225, 1.04)]],
};

/** Chakra colours, crown to root (Sahasrara … Muladhara), as CSS tokens. */
export const CHAKRA = ['var(--ch-1)', 'var(--ch-2)', 'var(--ch-3)', 'var(--ch-4)', 'var(--ch-5)', 'var(--ch-6)', 'var(--ch-7)'];

/** Ma Trận Định Mệnh, laid out like the standard chart: the octagon of the main square (A B C D) and the
 *  ancestral square (F G H I), the points on each arm, the ancestral lines, the love/money diagonal, and
 *  the age cycle around the edge (0 years at A, counting clockwise in 10-year sides). */
/** With `onZone`, the seven zones and lines are buttons: the chosen one stays bright and the rest of the figure fades. */
export function MatrixStar({ r, showAges, zone = null, onZone }: { r: MatrixResult; showAges: boolean; zone?: string | null; onZone?: (z: string | null) => void }) {
  const lit = new Set<string>(zone ? MATRIX_ZONES.find((z) => z.id === zone)?.points.map(([id]) => id) ?? [] : []);
  const op = (id?: string) => (!zone ? 1 : id && lit.has(id) ? 1 : 0.16);
  // R sized so the age ring sits just inside the outer disc (r 352): no empty band around the figure.
  const C = 360, R = 275;
  const at = (deg: number, f = 1) => polar(C, C, R * f, deg);
  const xy = (p: { x: number; y: number }) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  const OCT: [number, number][] = [[270, r.A.value], [315, r.F.value], [0, r.B.value], [45, r.G.value], [90, r.C.value], [135, r.H.value], [180, r.D.value], [225, r.I.value]];
  const a = r.arms, g = r.ancestors;
  // `fill`: a chakra colour fills the disc and the number turns white (dark on the yellow Manipura).
  const dot = (p: { x: number; y: number }, v: number, rad: number, stroke: string, size = 14, key?: string, fill?: string, id?: string) => (
    <g key={key} opacity={op(id)} className="mx-pt">
      <circle cx={p.x} cy={p.y} r={rad} fill={fill ?? 'var(--surface)'} stroke={fill ?? stroke} strokeWidth={1.4} />
      <text x={p.x} y={p.y + size * 0.36} textAnchor="middle" fontSize={size} fontWeight={650} className="svg-text" style={fill ? { fill: fill === CHAKRA[4] ? '#1d1a00' : '#ffffff' } : undefined}>{v}</text>
    </g>
  );
  // arms: [angle, fraction of R, point, chakra colour]. The chakra points follow the health table: A/B Sahasrara,
  // A+(A+E)/B+(B+E) Ajna, A+E/B+E Vishuddha, the inner A/B points Anahata, E Manipura, C+E/D+E Svadhisthana, C/D Muladhara.
  const arm: [number, number, { value: number }, string | undefined, string][] = [
    [270, 0.8, a.a2, CHAKRA[1], 'a2'], [270, 0.66, a.a1, CHAKRA[2], 'a1'], [270, 0.38, a.a3, CHAKRA[3], 'a3'],
    [0, 0.8, a.b2, CHAKRA[1], 'b2'], [0, 0.66, a.b1, CHAKRA[2], 'b1'], [0, 0.38, a.b3, CHAKRA[3], 'b3'],
    [90, 0.8, a.c2, undefined, 'c2'], [90, 0.66, a.c1, CHAKRA[5], 'c1'], [180, 0.8, a.d2, undefined, 'd2'], [180, 0.66, a.d1, CHAKRA[5], 'd1'],
  ];
  const MAIN_ID: Record<number, string> = { 270: 'A', 0: 'B', 90: 'C', 180: 'D', 315: 'F', 45: 'G', 135: 'H', 225: 'I' };
  const CORNER_ID: Record<number, string> = { 315: 'F', 45: 'G', 135: 'H', 225: 'I' };
  const anc: [number, { value: number }, { value: number }][] = [[315, g.F1, g.F2], [45, g.G1, g.G2], [135, g.H1, g.H2], [225, g.I1, g.I2]];
  const d1 = at(180, 0.66), c1 = at(90, 0.66);
  // a point on the love/money diagonal; `off` moves it toward the centre side
  const along = (t: number, off = 0) => ({ x: d1.x + (c1.x - d1.x) * t - off * 0.7071, y: d1.y + (c1.y - d1.y) * t - off * 0.7071 });
  const lines: [number, string][] = [[315, t('dòng nam', 'male line')], [135, ''], [45, t('dòng nữ', 'female line')], [225, '']];
  return (
    <svg className="chart-svg" viewBox="0 0 720 720" role="img" style={{ maxWidth: 760 }}
      aria-label={`${t('Ma Trận Định Mệnh: trung tâm', 'Destiny Matrix: centre')} ${r.E.value}, A ${r.A.value}, B ${r.B.value}, C ${r.C.value}, D ${r.D.value}`}>
      <circle cx={C} cy={C} r={352} fill="var(--surface)" stroke="var(--line)" className="hair" />
      <g opacity={zone ? 0.22 : 1} className="mx-frame">
      {/* frame: octagon (age ring), main square, ancestral square, axes */}
      <polygon points={OCT.map(([d]) => xy(at(d))).join(' ')} fill="none" stroke="var(--line-strong)" />
      <polygon points={[270, 0, 90, 180].map((d) => xy(at(d))).join(' ')} fill="none" stroke="var(--muted)" strokeWidth={1.6} />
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
      {(() => { const m = at(180, 0.53); return <text x={m.x - 10} y={m.y + 5} textAnchor="end" fontSize={13} fontWeight={700} className="svg-text" style={{ fill: 'var(--muted)' }}>{t('đuôi nghiệp ↓', 'karmic tail ↓')}</text>; })()}
      {/* love / money diagonal from D+E to C+E */}
      <line x1={d1.x} y1={d1.y} x2={c1.x} y2={c1.y} stroke="var(--bronze)" strokeDasharray="5 4" />
      </g>
      {/* the chosen zone or line, traced in the accent under its points */}
      {zone && (() => {
        const seg = ZONE_SEG[zone]; if (!seg) return null;
        return seg(at, along).map(([u, w], i) => <line key={i} x1={u.x} y1={u.y} x2={w.x} y2={w.y} stroke="var(--bronze)" strokeWidth={7} strokeLinecap="round" opacity={0.55} />);
      })()}
      {dot(along(0.25), r.love.present.value, 17, 'var(--bronze)', 15, undefined, undefined, 'loveNow')}
      {dot(along(0.5), r.money.block.value, 17, 'var(--bronze)', 15, undefined, undefined, 'heart')}
      {dot(along(0.75), r.money.growth.value, 17, 'var(--bronze)', 15, undefined, undefined, 'growth')}
      <text {...along(0.36, 33)} textAnchor="middle" fontSize={22} style={{ fill: 'var(--bronze)' }} opacity={op(zone === 'tinh-duyen' ? 'loveNow' : undefined)} aria-hidden="true">♥</text>
      <text {...along(0.66, 33)} textAnchor="middle" fontSize={22} fontWeight={700} style={{ fill: 'var(--bronze)' }} opacity={op(zone === 'tai-chinh' ? 'growth' : undefined)} aria-hidden="true">$</text>
      <g opacity={zone ? 0.22 : 1}>
      {/* age cycle on the octagon */}
      {showAges && OCT.map(([deg], i) => {
        const v0 = at(deg), v1 = at(OCT[(i + 1) % 8]![0]), mx = (v0.x + v1.x) / 2, my = (v0.y + v1.y) / 2;
        const len = Math.hypot(mx - C, my - C), nx = (mx - C) / len, ny = (my - C) / len;
        const lab = polar(C, C, R + 52, deg);
        return (
          <g key={deg}>
            <text x={lab.x} y={lab.y + 4} transform={deg === 270 ? `rotate(-90 ${lab.x} ${lab.y})` : deg === 90 ? `rotate(90 ${lab.x} ${lab.y})` : undefined} textAnchor="middle" fontSize={12.5} fontWeight={600} className="svg-text" style={{ fill: 'var(--muted)' }}>{i * 10} {t('tuổi', 'yrs')}</text>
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
      </g>
      {/* points on the arms, ancestral points, the two points beside the centre */}
      {arm.map(([d, f, p, ch, id], i) => dot(at(d, f), p.value, f === 0.38 ? 17 : 19, 'var(--line-strong)', 16, `arm${i}`, ch, id))}
      {anc.map(([d, x1, x2]) => <g key={d}>{dot(at(d, 0.7), x1.value, 17, 'var(--line-strong)', 15, undefined, undefined, `${CORNER_ID[d]}1`)}{dot(at(d, 0.83), x2.value, 18, 'var(--line-strong)', 15, undefined, undefined, `${CORNER_ID[d]}2`)}</g>)}
      {dot(at(90, 0.27), r.nearCentre[0].value, 17, 'var(--line-strong)', 15)}
      {dot(at(90, 0.39), r.nearCentre[1].value, 17, 'var(--line-strong)', 15)}
      {/* main points and corners */}
      {OCT.map(([d, v], i) => {
        const p = at(d), main = i % 2 === 0;
        return (
          <g key={d} opacity={op(MAIN_ID[d])}>
            {/* A and B are Sahasrara (violet), C and D Muladhara (red); the corners F G H I stay plain */}
            <circle cx={p.x} cy={p.y} r={main ? 29 : 25} fill={main ? (d === 270 || d === 0 ? CHAKRA[0] : CHAKRA[6]) : 'var(--surface)'} stroke={main ? 'none' : 'var(--line-strong)'} strokeWidth={1.5} />
            <text x={p.x} y={p.y + (main ? 8 : 6.5)} textAnchor="middle" fontSize={main ? 24 : 19} fontWeight={700} className="svg-text" style={main ? { fill: '#ffffff' } : undefined}>{v}</text>
          </g>
        );
      })}
      {/* centre point E: a main point, drawn a little heavier than the corners */}
      <g opacity={op('E')}>
      <circle cx={C} cy={C} r={34} fill={CHAKRA[4]} />
      <text x={C} y={C + 10} textAnchor="middle" fontSize={28} fontWeight={700} className="svg-text" style={{ fill: '#1d1a00' }}>{r.E.value}</text>
      </g>
      {/* hit areas on top: one band per zone or line, one disc for the centre */}
      {onZone && MATRIX_ZONES.map((z) => {
        const seg = ZONE_SEG[z.id];
        const on = zone === z.id, pick = () => onZone(on ? null : z.id);
        const shape = seg ? seg(at, along, true).map(([u, w], i) => <polygon key={i} points={band(u, w, 30).map(xy).join(' ')} className="mx-hit" />)
          : <circle cx={C} cy={C} r={42} className="mx-hit" />;
        return (
          <g key={z.id} role="button" tabIndex={0} aria-pressed={on} aria-label={`${(LANG === 'en' && ZONE_EN[z.id]?.title) || z.title}: ${on ? t('bỏ chọn', 'deselect') : t('xem luận giải', 'show the reading')}`} className={`mx-zone${on ? ' on' : ''}`}
            onClick={pick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }}>
            <title>{`${(LANG === 'en' && ZONE_EN[z.id]?.title) || z.title}: ${t('bấm để xem chi tiết', 'press for details')}`}</title>
            {shape}
          </g>
        );
      })}
    </svg>
  );
}
