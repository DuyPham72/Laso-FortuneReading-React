import { t, LANG, el as elName, tenGod, tenGodShort, stage, relation, stemName, branchName, ganzhi, ganzhiFull, nayin, relText } from '../services/i18n';
import { useState } from 'react';
import type { BaziResult, Pillar } from '@laso/engines/bazi';
import { bandPath } from './drum';

const EL_COLOR: Record<string, string> = { Mộc: 'var(--wx-air)', Hỏa: 'var(--wx-fire)', Thổ: 'var(--wx-earth)', Kim: 'var(--wx-metal)', Thủy: 'var(--wx-water)' };
const COLS: [keyof BaziResult['pillars'], string][] = [['year', t('Năm', 'Year')], ['month', t('Tháng', 'Month')], ['day', t('Ngày', 'Day')], ['hour', t('Giờ', 'Hour')]];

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
    return <>{LANG === 'en' ? <><span className="pl-big pl-big-en">{part === 'stem' ? stemName(vi!) : branchName(vi!)}</span></> : <span className="pl-big">{vi}</span>}{showHan && <span className="han pl-han">{han}</span>}</>;
  };
  return (
    <table className="pillars">
      <thead><tr><th scope="col"><span className="visually-hidden">{t('Hàng', 'Row')}</span></th>{COLS.map(([k, l]) => (
        <th key={k} scope="col" {...cellProps(k)}>{onSelect && chart.pillars[k]
          ? <button type="button" className="pl-pick" aria-pressed={k === selected} title={t(`Trụ ${l.toLowerCase()}: bấm để xem trụ này nói về điều gì`, `${l} pillar: press to see what it covers`)} onFocus={() => setHover(k)} onBlur={() => setHover(null)}>{l}</button>
          : l}</th>
      ))}</tr></thead>
      <tbody>
        <tr><th scope="row">{t('Thập thần', 'Ten god')}</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k} {...cellProps(k)}>{p ? (p.tenGod ? tenGod(p.tenGod) : t('Nhật chủ', 'Day master')) : '—'}</td>; })}</tr>
        <tr className="pl-row"><th scope="row">{t('Thiên can', 'Stem')}</th>{COLS.map(([k]) => <td key={k} {...cellProps(k)} {...(k === 'day' ? { 'data-dm': '' } : {})}>{cell(chart.pillars[k], 'stem')}</td>)}</tr>
        <tr className="pl-row"><th scope="row">{t('Địa chi', 'Branch')}</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k} {...cellProps(k)}>{cell(p, 'branch')}{detail && p?.void && <span className="pl-void">{t('không vong', 'void')}</span>}</td>; })}</tr>
        {detail && <><tr><th scope="row">{t('Tàng can', 'Hidden stems')}</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k} {...cellProps(k)}>{p ? p.hidden.map((h) => <div key={h.stem}>{stemName(h.stem)} <span className="hint" title={tenGod(h.tenGod)}>{tenGodShort(h.tenGod)}</span></div>) : '—'}</td>; })}</tr>
        <tr><th scope="row">{t('Nạp âm', 'Element image')}</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k} {...cellProps(k)}>{p ? nayin(p.nayin) : '—'}</td>; })}</tr>
        <tr><th scope="row">{t('Trường sinh', 'Life stage')}</th>{COLS.map(([k]) => { const p = chart.pillars[k]; return <td key={k} {...cellProps(k)}>{p ? stage(p.lifeStage) : '—'}</td>; })}</tr></>}
      </tbody>
      {detail && <caption className="pl-caption">{t('Trường sinh: trạng thái của Nhật chủ trên chi của từng trụ. Không vong (theo trụ ngày):', 'Life stage: the state of the day master on each pillar’s branch. Void branches (from the day pillar):')} {chart.voidBranches.map(branchName).join(', ')}.{LANG === 'en' && ' Hidden stems: F Friend, RW Rob Wealth, EG Eating God, HO Hurting Officer, IW/DW Indirect/Direct Wealth, 7K Seven Killings, DO Direct Officer, IR/DR Indirect/Direct Resource.'}</caption>}
    </table>
  );
}

const PILLAR_VI = { year: t('năm', 'year'), month: t('tháng', 'month'), day: t('ngày', 'day'), hour: t('giờ', 'hour') } as const;
/** Hợp and xung among the pillars, combinations first. */
export function Relations({ chart }: { chart: BaziResult }) {
  const list = [...chart.relations].sort((a, b) => (a.tone === b.tone ? 0 : a.tone === 'hợp' ? -1 : 1));
  if (!list.length) return <p className="hint">{t('Các trụ không có cặp hợp, xung, hình, hại hay phá nào.', 'No combinations, clashes, punishments, harms or breaks between the pillars.')}</p>;
  return (
    <ul className="bz-rel">
      {list.map((r, i) => (
        <li key={i} className={r.tone === 'hợp' ? 'hop' : 'xung'}>
          <b>{relation(r.kind)}</b>
          <span>{relText(r.text)}</span>
          <span className="bz-rel-p">{t('trụ', 'pillars:')} {r.pillars.map((p) => PILLAR_VI[p]).join(', ')}</span>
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
    <svg className="chart-svg" viewBox="0 0 320 320" role="img" aria-label={`${t('Ngũ hành', 'Five elements')}: ${entries.map(([e, v]) => `${elName(e)} ${v}`).join(', ')}`} style={{ maxWidth: 320 }}>
      {entries.map(([el, v]) => {
        const a0 = a, a1 = a + (v / total) * 360; a = a1;
        if (v === 0) return null;
        return <g key={el}><path d={bandPath(C, C, 96, 154, a0, a1 - 0.6)} fill={EL_COLOR[el]} fillOpacity={0.75} />
        </g>;
      })}
      {/* the day master's stem; its element and role are spelled out in the heading above */}
      <text x={C} y={C + 14} textAnchor="middle" fontSize={t('40', '24')} fontWeight={800} className="svg-text">{stemName(chart.dayMaster.stem)}</text>
    </svg>
  );
}

export function ElementLegend({ chart }: { chart: BaziResult }) {
  return (
    <ul className="el-bars" aria-label={t('Số lượng ngũ hành', 'Amount of each element')}>
      {Object.entries(chart.elements).map(([el, v]) => {
        const max = Math.max(...Object.values(chart.elements), 1);
        return <li key={el}><span className="el-name"><i className="dot" style={{ background: EL_COLOR[el] }} />{elName(el)}</span><span className="el-bar"><i style={{ width: `${(v / max) * 100}%`, background: EL_COLOR[el] }} /></span><b>{v}</b></li>;
      })}
    </ul>
  );
}

export function LuckBand({ chart, age }: { chart: BaziResult; age: number }) {
  return (
    <ol className="luck" aria-label={t('Đại vận', 'Luck pillars')}>
      {chart.luck.periods.slice(0, 9).map((p, i) => {
        const next = chart.luck.periods[i + 1]?.startAge ?? p.startAge + 10;
        const now = age >= p.startAge && age < next;
        return <li key={i} className={now ? 'now' : ''} aria-current={now ? 'step' : undefined}><b>{ganzhi(p.name)}</b><span>{Math.floor(p.startAge)}–{Math.floor(next) - 1} {t('tuổi', 'yrs')}</span><span className="hint">{p.startYear}</span></li>;
      })}
    </ol>
  );
}

const PILLAR_ABOUT: Record<PillarKey, [string, string]> = {
  year: [t('Trụ năm', 'Year pillar'), t('Gốc gác, gia đình lớn và những năm đầu đời (khoảng 0–16 tuổi).', 'Roots, the wider family and the early years (about 0–16).')],
  month: [t('Trụ tháng', 'Month pillar'), t('Cha mẹ, anh chị em và môi trường học tập, làm việc (khoảng 16–32 tuổi). Chi tháng cũng cho biết mùa sinh.', 'Parents, siblings and the setting of study and work (about 16–32). The month branch also gives the season of birth.')],
  day: [t('Trụ ngày', 'Day pillar'), t('Chính bạn: thiên can ngày là Nhật chủ; địa chi ngày gắn với người bạn đời (khoảng 32–48 tuổi).', 'You: the day stem is the day master; the day branch is tied to your partner (about 32–48).')],
  hour: [t('Trụ giờ', 'Hour pillar'), t('Con cái, ước mơ và những năm về sau (từ khoảng 48 tuổi).', 'Children, dreams and the later years (from about 48).')],
};
const TEN_GOD_PLAIN: Record<string, string> = {
  'Tỷ Kiên': t('người ngang hàng: bạn bè, sự tự lập', 'peers: friends, independence'),
  'Kiếp Tài': t('cạnh tranh: dám làm, bạn cùng chí hướng', 'rivalry: daring, like-minded allies'),
  'Thực Thần': t('thể hiện nhẹ nhàng: tài năng, sự thong thả', 'easy expression: talent, leisure'),
  'Thương Quan': t('sáng tạo, phá cách, lời nói sắc sảo', 'creative, unconventional, sharp words'),
  'Thiên Tài': t('cơ hội bên ngoài, nguồn lực linh hoạt', 'outside chances, flexible resources'),
  'Chính Tài': t('thành quả từ công sức, sự ổn định', 'earned results, stability'),
  'Thất Sát': t('áp lực và thử thách, sự quyết đoán', 'pressure and challenge, decisiveness'),
  'Chính Quan': t('khuôn phép, trách nhiệm, danh dự', 'order, duty, honour'),
  'Thiên Ấn': t('học hỏi điều khác lạ, trực giác', 'unusual learning, intuition'),
  'Chính Ấn': t('được nâng đỡ: học vấn, sự che chở', 'support: education, protection'),
};
const STAGE_PLAIN: Record<string, string> = {
  'Trường sinh': t('bắt đầu lớn lên', 'starting to grow'), 'Mộc dục': t('còn non, dễ đổi thay', 'young, easily changed'), 'Quan đới': t('trưởng thành dần', 'maturing'), 'Lâm quan': t('vững vàng', 'steady'),
  'Đế vượng': t('mạnh nhất', 'at its strongest'), Suy: t('bắt đầu chậm lại', 'slowing down'), Bệnh: t('yếu dần', 'weakening'), Tử: t('lặng xuống', 'going quiet'), Mộ: t('cất giữ, thu vào', 'stored away'),
  Tuyệt: t('cạn, chuẩn bị đổi mới', 'spent, ready to renew'), Thai: t('mầm mới hình thành', 'a new seed forming'), Dưỡng: t('được nuôi dưỡng', 'being nourished'),
};
const ZODIAC = LANG === 'en' ? ['Rat', 'Ox', 'Tiger', 'Cat', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'] : ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];
const EL = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'].map(elName);
const BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

/** What one pillar says: its place in life, its stem (element, ten god) and branch (zodiac animal); in the expert
 *  view also the hidden stems, nạp âm, life stage, không vong and the relations it takes part in. */
export function PillarCard({ chart, k, detail }: { chart: BaziResult; k: PillarKey; detail: boolean }) {
  const p = chart.pillars[k];
  if (!p) return null;
  const [title, about] = PILLAR_ABOUT[k];
  const [stem, branch] = p.name.split(' ');
  const yy = (i: number) => (i % 2 === 0 ? t('dương', 'yang') : t('âm', 'yin'));
  const rel = chart.relations.filter((r) => r.pillars.includes(k));
  return (
    <section className="card pl-card" aria-live="polite">
      <h3 className="card-title"><span className="pl-tag">{title}</span> {ganzhiFull(p.name)}</h3>
      <p className="pl-about">{about}</p>
      <dl className="facts">
        <dt>{t('Thiên can', 'Stem')}</dt><dd>{t(`${stem} · ${EL[Math.floor(p.stem / 2)]} ${yy(p.stem)}`, stemName(stem!))}</dd>
        <dt>{k === 'day' ? t('Vai trò', 'Role') : t('Thập thần', 'Ten god')}</dt><dd>{p.tenGod ? <>{tenGod(p.tenGod)}: {TEN_GOD_PLAIN[p.tenGod]}</> : t('Nhật chủ, đại diện cho chính bạn', 'Day master: it stands for you')}</dd>
        <dt>{t('Địa chi', 'Branch')}</dt><dd>{t(`${branch} (con ${ZODIAC[p.branch]})`, `${ZODIAC[p.branch]}`)} · {EL[BRANCH_EL[p.branch]!]} {yy(p.branch)}</dd>
        {detail && <>
          <dt>{t('Tàng can', 'Hidden stems')}</dt><dd>{p.hidden.map((h) => `${stemName(h.stem)} (${tenGod(h.tenGod)})`).join(', ')}</dd>
          <dt>{t('Nạp âm', 'Element image')}</dt><dd>{nayin(p.nayin)}</dd>
          <dt>{t('Trường sinh', 'Life stage')}</dt><dd>{stage(p.lifeStage)}: {STAGE_PLAIN[p.lifeStage]}</dd>
          {p.void && <><dt>{t('Không vong', 'Void')}</dt><dd>{t(`chi ${branch} rơi vào không vong`, `the ${branch} branch is void`)}</dd></>}
        </>}
      </dl>
      {detail && rel.length > 0 && <ul className="bz-rel pl-rel">{rel.map((r, i) => <li key={i} className={r.tone === 'hợp' ? 'hop' : 'xung'}><b>{relation(r.kind)}</b><span>{relText(r.text)}</span></li>)}</ul>}
    </section>
  );
}
