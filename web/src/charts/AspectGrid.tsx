import type { WesternResult } from '@laso/engines/western';
import { GLYPH, PLANET_SHORT, HARMONY, TENSION } from './Wheel';

export const ASPECT_GLYPH: Record<string, string> = { conjunction: '☌', opposition: '☍', trine: '△', square: '□', sextile: '⚹', quincunx: '⚻', semisextile: '⚺' };
export const ASPECT_VI: Record<string, string> = { conjunction: 'Hợp', opposition: 'Đối', trine: 'Tam hợp', square: 'Vuông', sextile: 'Lục hợp', quincunx: 'Bất toàn', semisextile: 'Bán lục hợp' };

/** Aspectarian: a triangular grid, one cell per pair of points, the aspect glyph and its orb inside. */
export function AspectGrid({ chart }: { chart: WesternResult }) {
  const pts = [...chart.positions.filter((p) => p.body !== 'MeanNode').map((p) => p.body), ...(chart.angles ? ['ASC', 'MC'] : [])];
  const name = (id: string) => PLANET_SHORT[id] ?? id;
  const find = (a: string, b: string) => chart.aspects.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
  return (
    <div className="asp-wrap">
      <table className="asp-grid">
        <caption className="visually-hidden">Bảng góc chiếu giữa các hành tinh và hai góc ASC, MC</caption>
        <thead><tr><td />{pts.slice(0, -1).map((c) => <th key={c} scope="col" title={name(c)}>{GLYPH[c]}</th>)}</tr></thead>
        <tbody>
          {pts.slice(1).map((r, i) => (
            <tr key={r}>
              <th scope="row">{r !== 'ASC' && r !== 'MC' && <span className="asp-g">{GLYPH[r]}</span>}{name(r)}</th>
              {pts.slice(0, i + 1).map((c) => {
                const a = find(r, c);
                if (!a) return <td key={c} />;
                const cls = HARMONY.has(a.type) ? 'h' : TENSION.has(a.type) ? 't' : 'n';
                return (
                  <td key={c} className={cls} title={`${name(r)} ${ASPECT_VI[a.type]!.toLowerCase()} ${name(c)}, orb ${a.orb.toFixed(1)}°, ${a.applying ? 'áp sát' : 'rời xa'}`}>
                    <span className="asp-s">{ASPECT_GLYPH[a.type]}</span><span className="asp-o">{a.orb.toFixed(0)}°</span>
                    <span className="visually-hidden">{`${name(r)} ${ASPECT_VI[a.type]} ${name(c)}`}</span>
                  </td>
                );
              })}
              {pts.slice(i + 1, -1).map((c) => <td key={c} className="empty" />)}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="asp-key">
        {Object.entries(ASPECT_GLYPH).filter(([k]) => chart.aspects.some((a) => a.type === k) || ['conjunction', 'opposition', 'trine', 'square', 'sextile'].includes(k)).map(([k, g]) => <span key={k}><b className={HARMONY.has(k) ? 'h' : TENSION.has(k) ? 't' : 'n'}>{g}</b> {ASPECT_VI[k]}</span>)}
        <span className="hint">Số nhỏ là orb (độ lệch so với góc chính xác). Rê chuột vào ô để xem áp sát hay rời xa.</span>
      </p>
    </div>
  );
}

const ELEMENT_VI: Record<string, string> = { fire: 'Lửa', earth: 'Đất', air: 'Khí', water: 'Nước' };
const MODALITY_VI: Record<string, string> = { cardinal: 'Thống lĩnh', fixed: 'Kiên định', mutable: 'Linh hoạt' };
/** Counts of the ten planets by element and by modality; the largest of each is set in bold. */
export function Balance({ chart }: { chart: WesternResult }) {
  const row = (rec: Record<string, number>, vi: Record<string, string>) => {
    const max = Math.max(...Object.values(rec));
    return Object.entries(rec).map(([k, v]) => <span key={k} className={v === max ? 'top' : ''}>{vi[k]} <b>{v}</b></span>);
  };
  return (
    <div className="balance">
      <p><span className="balance-k">Nguyên tố</span>{row(chart.distribution.element, ELEMENT_VI)}</p>
      <p><span className="balance-k">Tính chất</span>{row(chart.distribution.modality, MODALITY_VI)}</p>
    </div>
  );
}

/** Chart ruler (ruler of the Ascendant's sign) and the ruler of each house. */
export function HouseRulers({ chart }: { chart: WesternResult }) {
  const hr = chart.houseRulers;
  if (!hr) return <p className="hint">Cần giờ sinh để tính các nhà và chủ tinh của chúng.</p>;
  const ruler = (h: (typeof hr)[number]) => h.modern === h.traditional
    ? <>{h.traditional}</>
    : <>{h.traditional} <span className="hint">· hiện đại: {h.modern}{h.modernIn ? ` (nhà ${h.modernIn})` : ''}</span></>;
  const first = hr[0]!;
  return (
    <>
      <p className="callout"><b>Chủ tinh lá số: {first.traditional}</b>{first.modern !== first.traditional ? ` (hiện đại: ${first.modern})` : ''}, chủ của cung Mọc {first.sign}, nằm ở nhà {first.traditionalIn ?? '—'}.</p>
      <table className="data">
        <thead><tr><th className="num">Nhà</th><th>Cung trên đỉnh nhà</th><th>Chủ tinh</th><th className="num">Nằm ở nhà</th></tr></thead>
        <tbody>{hr.map((h) => <tr key={h.house}><td className="num">{h.house}</td><td>{h.sign}</td><td>{ruler(h)}</td><td className="num">{h.traditionalIn ?? '—'}</td></tr>)}</tbody>
      </table>
    </>
  );
}
