import type { BaziResult, Pillar } from '@laso/engines/bazi';
import { bandPath } from './drum';
import { DrumSun } from './DrumMark';

const EL_COLOR: Record<string, string> = { Mộc: 'var(--sys-tuvi)', Hỏa: 'var(--sys-bazi)', Thổ: 'var(--sys-numerology)', Kim: 'var(--line-strong)', Thủy: 'var(--sys-western)' };
const COLS: [keyof BaziResult['pillars'], string][] = [['year', 'Năm'], ['month', 'Tháng'], ['day', 'Ngày'], ['hour', 'Giờ']];

/** Tứ Trụ table: four pillars as columns, Năm → Giờ. */
export function Pillars({ chart, showHan, detail = true }: { chart: BaziResult; showHan: boolean; detail?: boolean }) {
  const cell = (p: Pillar | null, part: 'stem' | 'branch') => {
    if (!p) return <span className="hint">—</span>;
    const [vi, han] = part === 'stem' ? [p.name.split(' ')[0], p.han[0]] : [p.name.split(' ')[1], p.han[1]];
    return <><span className="pl-big">{vi}</span>{showHan && <span className="han pl-han">{han}</span>}</>;
  };
  return (
    <table className="pillars">
      <thead><tr><th scope="col"><span className="visually-hidden">Hàng</span></th>{COLS.map(([k, l]) => <th key={k} scope="col">{l}</th>)}</tr></thead>
      <tbody>
        <tr><th scope="row">Thập thần</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k}>{p ? (p.tenGod ?? 'Nhật chủ') : '—'}</td>; })}</tr>
        <tr className="pl-row"><th scope="row">Thiên can</th>{COLS.map(([k]) => <td key={k} className={k === 'day' ? 'dm' : ''}>{cell(chart.pillars[k], 'stem')}</td>)}</tr>
        <tr className="pl-row"><th scope="row">Địa chi</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k}>{cell(p, 'branch')}{detail && p?.void && <span className="pl-void">không vong</span>}</td>; })}</tr>
        {detail && <><tr><th scope="row">Tàng can</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k}>{p ? p.hidden.map((h) => <div key={h.stem}>{h.stem} <span className="hint">{h.tenGod}</span></div>) : '—'}</td>; })}</tr>
        <tr><th scope="row">Nạp âm</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k}>{p ? p.nayin : '—'}</td>; })}</tr>
        <tr><th scope="row">Trường sinh</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k}>{p ? p.lifeStage : '—'}</td>; })}</tr></>}
      </tbody>
      {detail && <caption className="pl-caption">Trường sinh: trạng thái của Nhật chủ trên chi của từng trụ. Không vong (theo trụ ngày): {chart.voidBranches.join(', ')}.</caption>}
    </table>
  );
}

const PILLAR_VI = { year: 'năm', month: 'tháng', day: 'ngày', hour: 'giờ' } as const;
/** Hợp and xung among the pillars, combinations first. */
export function Relations({ chart }: { chart: BaziResult }) {
  const list = [...chart.relations].sort((a, b) => (a.tone === b.tone ? 0 : a.tone === 'hợp' ? -1 : 1));
  if (!list.length) return <p className="hint">Các trụ không có cặp hợp, xung, hình, hại hay phá nào.</p>;
  return (
    <ul className="bz-rel">
      {list.map((r, i) => (
        <li key={i} className={r.tone === 'hợp' ? 'hop' : 'xung'}>
          <b>{r.kind}</b>
          <span>{r.text}</span>
          <span className="bz-rel-p">trụ {r.pillars.map((p) => PILLAR_VI[p]).join(', ')}</span>
        </li>
      ))}
    </ul>
  );
}

/** Five-element balance as a drum ring around the day master. */
export function ElementRing({ chart }: { chart: BaziResult }) {
  const C = 160, entries = Object.entries(chart.elements), total = entries.reduce((s, [, v]) => s + v, 0) || 1;
  let a = 0;
  return (
    <svg className="chart-svg" viewBox="0 0 320 320" role="img" aria-label={`Ngũ hành: ${entries.map(([e, v]) => `${e} ${v}`).join(', ')}`} style={{ maxWidth: 320 }}>
      {entries.map(([el, v]) => {
        const a0 = a, a1 = a + (v / total) * 360; a = a1;
        if (v === 0) return null;
        return <g key={el}><path d={bandPath(C, C, 96, 154, a0, a1 - 0.6)} fill={EL_COLOR[el]} fillOpacity={0.75} />
        </g>;
      })}
      <circle cx={C} cy={C} r={90} fill="var(--shell)" />
      <DrumSun cx={C} cy={C} rOut={84} rIn={40} />
      <circle cx={C} cy={C} r={38} fill="var(--shell)" />
      <text x={C} y={C - 2} textAnchor="middle" fontSize={16} fontWeight={700} className="svg-text" style={{ fill: 'var(--shell-ink)' }}>{chart.dayMaster.stem}</text>
      <text x={C} y={C + 15} textAnchor="middle" fontSize={11} className="svg-text" style={{ fill: 'var(--shell-muted)' }}>{chart.dayMaster.element}</text>
    </svg>
  );
}

export function ElementLegend({ chart }: { chart: BaziResult }) {
  return (
    <ul className="legend" aria-label="Số lượng ngũ hành" style={{ listStyle: 'none', padding: 0, marginTop: 8 }}>
      {Object.entries(chart.elements).map(([el, v]) => <li key={el}><span><i className="dot" style={{ background: EL_COLOR[el] }} />{el} <b>{v}</b></span></li>)}
    </ul>
  );
}

export function LuckBand({ chart, age }: { chart: BaziResult; age: number }) {
  return (
    <ol className="luck" aria-label="Đại vận">
      {chart.luck.periods.slice(0, 9).map((p, i) => {
        const next = chart.luck.periods[i + 1]?.startAge ?? p.startAge + 10;
        const now = age >= p.startAge && age < next;
        return <li key={i} className={now ? 'now' : ''} aria-current={now ? 'step' : undefined}><b>{p.name}</b><span>{Math.floor(p.startAge)}–{Math.floor(next) - 1} tuổi</span><span className="hint">{p.startYear}</span></li>;
      })}
    </ol>
  );
}
