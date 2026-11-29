import type { TuviResult } from '@laso/engines/tuvi';
import { DrumMark } from './DrumMark';

/** Traditional 4×4 board: [row, col] for each earthly branch (0 = Tý … 11 = Hợi). */
const CELL: Record<number, [number, number]> = {
  5: [1, 1], 6: [1, 2], 7: [1, 3], 8: [1, 4], 4: [2, 1], 9: [2, 4], 3: [3, 1], 10: [3, 4], 2: [4, 1], 1: [4, 2], 0: [4, 3], 11: [4, 4],
};
export const BRIGHT: Record<string, string> = { M: 'miếu', V: 'vượng', 'Đ': 'đắc', B: 'bình', H: 'hãm' };
/** Ngũ hành colour token for an element name. */
export const EL_VAR: Record<string, string> = { Kim: 'var(--el-kim)', Mộc: 'var(--el-moc)', Thủy: 'var(--el-thuy)', Hỏa: 'var(--el-hoa)', Thổ: 'var(--el-tho)' };
export const isHoa = (key: string) => /^Hoa(Loc|Quyen|Khoa|Ky)$/.test(key);

interface Props { chart: TuviResult; selected: number; onSelect: (branch: number) => void; showAnnual?: boolean; hint?: string }

/** Where a palace's line meets the centre square (0–100 on each axis): the cell centre clamped to the square. */
function anchor(branch: number) {
  const [row, col] = CELL[branch]!;
  const k = (v: number) => (v <= 1 ? 0 : v >= 4 ? 100 : v === 2 ? 25 : 75);
  return { x: k(col), y: k(row) };
}

/** Annual (lưu niên) tags for one palace: the year's đại hạn and tiểu hạn, lưu sao and Lưu Tứ Hóa landing there. */
function annualTags(chart: TuviResult, branch: number): string[] {
  const a = chart.annual;
  if (!a) return [];
  return [
    ...(a.daiHanPalace === branch ? ['Đại hạn'] : []),
    ...(a.tieuHanPalace === branch ? ['Tiểu hạn'] : []),
    ...a.stars.filter((x) => x.palace === branch).map((x) => x.name.replace('Lưu ', 'L.')),
    ...a.tuHoa.filter((x) => x.palace === branch).map((x) => `L.Hóa ${x.hoa}`),
  ];
}

export function TuviBoard({ chart, selected, onSelect, showAnnual = false, hint }: Props) {
  const starStyle = (key: string, element: string) => (isHoa(key) ? undefined : { color: EL_VAR[element] });
  // Tam hợp: the selected palace and the two four branches away; xung chiếu: the one opposite.
  const tamHop = [selected, (selected + 4) % 12, (selected + 8) % 12];
  const xung = (selected + 6) % 12;
  const tri = tamHop.map(anchor), opp = anchor(xung);
  return (
    <>
      <div className="tuvi-board" role="group" aria-label="Lá số Tử Vi, 12 cung">
        {chart.palaces.map((p) => {
          const [row, col] = CELL[p.branch]!;
          const good = p.stars.filter((s) => s.kind < 10), bad = p.stars.filter((s) => s.kind >= 10);
          const on = p.branch === selected, menh = p.branch === chart.menhPalace;
          const rel = on ? ' on' : tamHop.includes(p.branch) ? ' tam-hop' : p.branch === xung ? ' xung' : '';
          return (
            <button key={p.branch} type="button" title={`Cung ${p.name}: bấm để xem cung này nói về điều gì`} className={`tv-cell${rel}`} style={{ gridRow: row, gridColumn: col }}
              aria-pressed={on} onClick={() => onSelect(p.branch)}>
              <span className="tv-head">
                <b className={`tv-chip${menh ? ' menh' : ''}`}>{p.name}{p.isBody ? ' · Thân' : ''}</b>
                <span className="tv-branch">{p.stem} {p.branchName} <i className="dot" style={{ background: EL_VAR[p.element] }} aria-hidden="true" /><span className="visually-hidden">hành {p.element}</span></span>
              </span>
              <span className="tv-major">
                {p.majorStars.length ? p.majorStars.map((s) => (
                  <span key={s.key} style={{ color: EL_VAR[s.element] }}>{s.name}{s.brightness ? <small> {BRIGHT[s.brightness]}</small> : null}</span>
                )) : <span className="tv-empty">Vô chính diệu</span>}
              </span>
              <span className="tv-minor">
                <span>{good.map((s) => <span key={s.key} className={isHoa(s.key) ? 'hoa' : ''} style={starStyle(s.key, s.element)}>{s.name}</span>)}</span>
                <span className="bad">{bad.map((s) => <span key={s.key} className={isHoa(s.key) ? 'hoa' : ''} style={starStyle(s.key, s.element)}>{s.name}</span>)}</span>
              </span>
              {showAnnual && (() => { const tags = annualTags(chart, p.branch); return tags.length ? <span className="tv-luu">{tags.map((x) => <b key={x}>{x}</b>)}</span> : null; })()}
              <span className="tv-foot"><span>{p.tuan ? 'Tuần ' : ''}{p.triet ? 'Triệt' : ''}</span><span aria-label={`Đại hạn ${p.daiHan} đến ${p.daiHan + 9} tuổi`}>{p.daiHan}–{p.daiHan + 9}</span></span>
            </button>
          );
        })}
        <div className="tv-centre" style={{ gridRow: '2 / 4', gridColumn: '2 / 4' }}>
          <svg className="tv-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {/* Three dashed lines out of the selected palace: to its two tam hợp palaces and to the one opposite. */}
            {tri.slice(1).map((a, i) => <line key={i} x1={tri[0]!.x} y1={tri[0]!.y} x2={a.x} y2={a.y} className="tv-tri" />)}
            <line x1={tri[0]!.x} y1={tri[0]!.y} x2={opp.x} y2={opp.y} className="tv-opp" />
          </svg>
          <div className="tv-info">
            <DrumMark detail="small" className="tv-sun" />
            <div className="tv-cuc">{chart.cuc.name}</div>
            <div className="tv-sub">{chart.yearCanChi} · tháng {chart.lunar.month}{chart.lunar.leap ? ' nhuận' : ''} · ngày {chart.lunar.day} · giờ {chart.hour}</div>
            <dl className="tv-facts">
              <dt>Mệnh</dt><dd>{chart.palaces[chart.menhPalace]!.branchName}</dd>
              <dt>Thân</dt><dd>{chart.palaces[chart.thanPalace]!.branchName}</dd>
              <dt>Bản mệnh</dt><dd><i className="dot" style={{ background: EL_VAR[chart.banMenh.element] }} aria-hidden="true" />{chart.banMenh.name}</dd>
              <dt>Cục</dt><dd><i className="dot" style={{ background: EL_VAR[chart.cuc.element] }} aria-hidden="true" />hành {chart.cuc.element}</dd>
              <dt>Âm dương</dt><dd>{chart.amDuongMenh}</dd>
              <dt>Mệnh chủ</dt><dd>{chart.menhChu}</dd>
              <dt>Thân chủ</dt><dd>{chart.thanChu}</dd>
            </dl>
            <div className="tv-sub">{chart.cucMenhRelation}</div>
          </div>
        </div>
      </div>
      {hint && <p className="chart-cap">{hint}</p>}
      <div className="legend tv-legend" aria-label="Chú thích">
        <span>Màu chữ của sao là ngũ hành:</span>
        {Object.entries(EL_VAR).map(([el, v]) => <span key={el}><i className="dot" style={{ background: v }} />{el}</span>)}
        <span><b className="tv-chip">Tên cung</b>lĩnh vực</span>
        <span><b className="tv-age">15–24</b>tuổi của đại hạn 10 năm</span>
        <span><b className="tv-age">Mậu Dần</b>can chi của cung</span>
        {showAnnual && chart.annual && <span><b className="tv-luu-key">L.</b>lưu niên năm {chart.annual.year} ({chart.annual.canChi})</span>}
        <span style={{ color: 'var(--bronze)', fontWeight: 600 }}>Tứ Hóa</span>
        <span><i className="tv-key-tri" aria-hidden="true" />tam hợp, xung chiếu</span>
      </div>
    </>
  );
}
