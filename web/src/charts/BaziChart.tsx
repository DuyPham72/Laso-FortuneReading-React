import { useState } from 'react';
import type { BaziResult, Pillar } from '@laso/engines/bazi';
import { bandPath } from './drum';

const EL_COLOR: Record<string, string> = { Mộc: 'var(--sys-tuvi)', Hỏa: 'var(--sys-bazi)', Thổ: 'var(--sys-numerology)', Kim: 'var(--line-strong)', Thủy: 'var(--sys-western)' };
const COLS: [keyof BaziResult['pillars'], string][] = [['year', 'Năm'], ['month', 'Tháng'], ['day', 'Ngày'], ['hour', 'Giờ']];

/** Tứ Trụ table: four pillars as columns, Năm → Giờ. */
export type PillarKey = keyof BaziResult['pillars'];
/** Tứ Trụ table; with `onSelect`, each pillar (column) is a button: hover lights the column, the chosen one stays lit. */
export function Pillars({ chart, showHan, detail = true, selected, onSelect }: { chart: BaziResult; showHan: boolean; detail?: boolean; selected?: PillarKey; onSelect?: (k: PillarKey) => void }) {
  const [hover, setHover] = useState<PillarKey | null>(null);
  const colCls = (k: PillarKey) => (onSelect ? `pl-col${k === selected ? ' on' : ''}${k === hover ? ' hover' : ''}` : '');
  const cellProps = (k: PillarKey) => (onSelect && chart.pillars[k] ? { className: colCls(k), onClick: () => onSelect(k), onMouseEnter: () => setHover(k), onMouseLeave: () => setHover(null) } : {});
  const cell = (p: Pillar | null, part: 'stem' | 'branch') => {
    if (!p) return <span className="hint">—</span>;
    const [vi, han] = part === 'stem' ? [p.name.split(' ')[0], p.han[0]] : [p.name.split(' ')[1], p.han[1]];
    return <><span className="pl-big">{vi}</span>{showHan && <span className="han pl-han">{han}</span>}</>;
  };
  return (
    <table className="pillars">
      <thead><tr><th scope="col"><span className="visually-hidden">Hàng</span></th>{COLS.map(([k, l]) => (
        <th key={k} scope="col" {...cellProps(k)}>{onSelect && chart.pillars[k]
          ? <button type="button" className="pl-pick" aria-pressed={k === selected} title={`Trụ ${l.toLowerCase()}: bấm để xem trụ này nói về điều gì`} onFocus={() => setHover(k)} onBlur={() => setHover(null)}>{l}</button>
          : l}</th>
      ))}</tr></thead>
      <tbody>
        <tr><th scope="row">Thập thần</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k} {...cellProps(k)}>{p ? (p.tenGod ?? 'Nhật chủ') : '—'}</td>; })}</tr>
        <tr className="pl-row"><th scope="row">Thiên can</th>{COLS.map(([k]) => <td key={k} {...cellProps(k)} {...(k === 'day' ? { 'data-dm': '' } : {})}>{cell(chart.pillars[k], 'stem')}</td>)}</tr>
        <tr className="pl-row"><th scope="row">Địa chi</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k} {...cellProps(k)}>{cell(p, 'branch')}{detail && p?.void && <span className="pl-void">không vong</span>}</td>; })}</tr>
        {detail && <><tr><th scope="row">Tàng can</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k} {...cellProps(k)}>{p ? p.hidden.map((h) => <div key={h.stem}>{h.stem} <span className="hint">{h.tenGod}</span></div>) : '—'}</td>; })}</tr>
        <tr><th scope="row">Nạp âm</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k} {...cellProps(k)}>{p ? p.nayin : '—'}</td>; })}</tr>
        <tr><th scope="row">Trường sinh</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k} {...cellProps(k)}>{p ? p.lifeStage : '—'}</td>; })}</tr></>}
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
      {/* the day master's stem; its element and role are spelled out in the heading above */}
      <text x={C} y={C + 14} textAnchor="middle" fontSize={40} fontWeight={800} className="svg-text">{chart.dayMaster.stem}</text>
    </svg>
  );
}

export function ElementLegend({ chart }: { chart: BaziResult }) {
  return (
    <ul className="el-bars" aria-label="Số lượng ngũ hành">
      {Object.entries(chart.elements).map(([el, v]) => {
        const max = Math.max(...Object.values(chart.elements), 1);
        return <li key={el}><span className="el-name"><i className="dot" style={{ background: EL_COLOR[el] }} />{el}</span><span className="el-bar"><i style={{ width: `${(v / max) * 100}%`, background: EL_COLOR[el] }} /></span><b>{v}</b></li>;
      })}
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

const PILLAR_ABOUT: Record<PillarKey, [string, string]> = {
  year: ['Trụ năm', 'Gốc gác, gia đình lớn và những năm đầu đời (khoảng 0–16 tuổi).'],
  month: ['Trụ tháng', 'Cha mẹ, anh chị em và môi trường học tập, làm việc (khoảng 16–32 tuổi). Chi tháng cũng cho biết mùa sinh.'],
  day: ['Trụ ngày', 'Chính bạn: thiên can ngày là Nhật chủ; địa chi ngày gắn với người bạn đời (khoảng 32–48 tuổi).'],
  hour: ['Trụ giờ', 'Con cái, ước mơ và những năm về sau (từ khoảng 48 tuổi).'],
};
const TEN_GOD_PLAIN: Record<string, string> = {
  'Tỷ Kiên': 'người ngang hàng: bạn bè, sự tự lập',
  'Kiếp Tài': 'cạnh tranh: dám làm, bạn cùng chí hướng',
  'Thực Thần': 'thể hiện nhẹ nhàng: tài năng, sự thong thả',
  'Thương Quan': 'sáng tạo, phá cách, lời nói sắc sảo',
  'Thiên Tài': 'cơ hội bên ngoài, nguồn lực linh hoạt',
  'Chính Tài': 'thành quả từ công sức, sự ổn định',
  'Thất Sát': 'áp lực và thử thách, sự quyết đoán',
  'Chính Quan': 'khuôn phép, trách nhiệm, danh dự',
  'Thiên Ấn': 'học hỏi điều khác lạ, trực giác',
  'Chính Ấn': 'được nâng đỡ: học vấn, sự che chở',
};
const STAGE_PLAIN: Record<string, string> = {
  'Trường sinh': 'bắt đầu lớn lên', 'Mộc dục': 'còn non, dễ đổi thay', 'Quan đới': 'trưởng thành dần', 'Lâm quan': 'vững vàng',
  'Đế vượng': 'mạnh nhất', Suy: 'bắt đầu chậm lại', Bệnh: 'yếu dần', Tử: 'lặng xuống', Mộ: 'cất giữ, thu vào',
  Tuyệt: 'cạn, chuẩn bị đổi mới', Thai: 'mầm mới hình thành', Dưỡng: 'được nuôi dưỡng',
};
const ZODIAC = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];
const EL = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];
const BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

/** What one pillar says: its place in life, its stem (element, ten god) and branch (zodiac animal); in the expert
 *  view also the hidden stems, nạp âm, life stage, không vong and the relations it takes part in. */
export function PillarCard({ chart, k, detail }: { chart: BaziResult; k: PillarKey; detail: boolean }) {
  const p = chart.pillars[k];
  if (!p) return null;
  const [title, about] = PILLAR_ABOUT[k];
  const [stem, branch] = p.name.split(' ');
  const yy = (i: number) => (i % 2 === 0 ? 'dương' : 'âm');
  const rel = chart.relations.filter((r) => r.pillars.includes(k));
  return (
    <section className="bz-card pl-card" aria-live="polite">
      <h3 className="bz-card-title"><span className="pl-tag">{title}</span> {p.name}</h3>
      <p className="pl-about">{about}</p>
      <dl className="facts">
        <dt>Thiên can</dt><dd>{stem} · {EL[Math.floor(p.stem / 2)]} {yy(p.stem)}</dd>
        <dt>{k === 'day' ? 'Vai trò' : 'Thập thần'}</dt><dd>{p.tenGod ? <>{p.tenGod}: {TEN_GOD_PLAIN[p.tenGod]}</> : 'Nhật chủ, đại diện cho chính bạn'}</dd>
        <dt>Địa chi</dt><dd>{branch} (con {ZODIAC[p.branch]}) · {EL[BRANCH_EL[p.branch]!]} {yy(p.branch)}</dd>
        {detail && <>
          <dt>Tàng can</dt><dd>{p.hidden.map((h) => `${h.stem} (${h.tenGod})`).join(', ')}</dd>
          <dt>Nạp âm</dt><dd>{p.nayin}</dd>
          <dt>Trường sinh</dt><dd>{p.lifeStage}: {STAGE_PLAIN[p.lifeStage]}</dd>
          {p.void && <><dt>Không vong</dt><dd>chi {branch} rơi vào không vong</dd></>}
        </>}
      </dl>
      {detail && rel.length > 0 && <ul className="bz-rel pl-rel">{rel.map((r, i) => <li key={i} className={r.tone === 'hợp' ? 'hop' : 'xung'}><b>{r.kind}</b><span>{r.text}</span></li>)}</ul>}
    </section>
  );
}
