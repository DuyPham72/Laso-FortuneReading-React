import { t, signName, bodyVi } from '../services/i18n';
import type { WesternResult } from '@laso/engines/western';
import { GLYPH, PLANET_SHORT, HARMONY, TENSION } from './Wheel';

export const ASPECT_GLYPH: Record<string, string> = { conjunction: '☌', opposition: '☍', trine: '△', square: '□', sextile: '⚹', quincunx: '⚻', semisextile: '⚺' };
export const ASPECT_VI: Record<string, string> = { conjunction: t('Hợp', 'Conjunction'), opposition: t('Đối', 'Opposition'), trine: t('Tam hợp', 'Trine'), square: t('Vuông', 'Square'), sextile: t('Lục hợp', 'Sextile'), quincunx: t('Bất toàn', 'Quincunx'), semisextile: t('Bán lục hợp', 'Semi-sextile') };

/** Aspectarian: a triangular grid, one cell per pair of points, the aspect glyph and its orb inside. */
export function AspectGrid({ chart }: { chart: WesternResult }) {
  const pts = [...chart.positions.filter((p) => p.body !== 'MeanNode').map((p) => p.body), ...(chart.angles ? ['ASC', 'MC'] : [])];
  const name = (id: string) => PLANET_SHORT[id] ?? id;
  const find = (a: string, b: string) => chart.aspects.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
  return (
    <div className="asp-wrap">
      <table className="asp-grid">
        <caption className="visually-hidden">{t('Bảng góc chiếu giữa các hành tinh và hai góc ASC, MC', 'Aspects between the planets and the ASC and MC angles')}</caption>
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
                  <td key={c} className={cls} title={`${name(r)} ${ASPECT_VI[a.type]!.toLowerCase()} ${name(c)}, orb ${a.orb.toFixed(1)}°, ${a.applying ? t('áp sát', 'applying') : t('rời xa', 'separating')}`}>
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
        <span className="hint">{t('Số nhỏ là orb (độ lệch so với góc chính xác). Rê chuột vào ô để xem áp sát hay rời xa.', 'The small number is the orb (distance from the exact angle). Hover a cell to see whether it is applying or separating.')}</span>
      </p>
    </div>
  );
}

const ELEMENT_VI: Record<string, string> = { fire: t('Lửa', 'Fire'), earth: t('Đất', 'Earth'), air: t('Khí', 'Air'), water: t('Nước', 'Water') };
const MODALITY_VI: Record<string, string> = { cardinal: t('Thống lĩnh', 'Cardinal'), fixed: t('Kiên định', 'Fixed'), mutable: t('Linh hoạt', 'Mutable') };
/** Counts of the ten planets by element and by modality; the largest of each is set in bold. */
export function Balance({ chart }: { chart: WesternResult }) {
  const row = (rec: Record<string, number>, vi: Record<string, string>) => {
    const max = Math.max(...Object.values(rec));
    return Object.entries(rec).map(([k, v]) => <span key={k} className={v === max ? 'top' : ''}>{vi[k]} <b>{v}</b></span>);
  };
  return (
    <div className="balance">
      <p><span className="balance-k">{t('Nguyên tố', 'Elements')}</span>{row(chart.distribution.element, ELEMENT_VI)}</p>
      <p><span className="balance-k">{t('Tính chất', 'Modalities')}</span>{row(chart.distribution.modality, MODALITY_VI)}</p>
    </div>
  );
}

/** Chart ruler (ruler of the Ascendant's sign) and the ruler of each house. */
export function HouseRulers({ chart }: { chart: WesternResult }) {
  const hr = chart.houseRulers;
  if (!hr) return <p className="hint">{t('Cần giờ sinh để tính các nhà và chủ tinh của chúng.', 'The houses and their rulers need the birth time.')}</p>;
  const ruler = (h: (typeof hr)[number]) => h.modern === h.traditional
    ? <>{bodyVi(h.traditional)}</>
    : <>{bodyVi(h.traditional)} <span className="hint">· {t('hiện đại', 'modern')}: {bodyVi(h.modern)}{h.modernIn ? ` (${t('nhà', 'house')} ${h.modernIn})` : ''}</span></>;
  const first = hr[0]!;
  return (
    <>
      <p className="callout"><b>{t('Chủ tinh lá số', 'Chart ruler')}: {bodyVi(first.traditional)}</b>{first.modern !== first.traditional ? ` (${t('hiện đại', 'modern')}: ${bodyVi(first.modern)})` : ''}{t(', chủ của cung Mọc ', ', ruler of the Ascendant in ')}{signName(first.sign)}{t(', nằm ở nhà ', ', sits in house ')}{first.traditionalIn ?? '—'}.</p>
      <table className="data">
        <thead><tr><th className="num">{t('Nhà', 'House')}</th><th>{t('Cung trên đỉnh nhà', 'Sign on the cusp')}</th><th>{t('Chủ tinh', 'Ruler')}</th><th className="num">{t('Nằm ở nhà', 'In house')}</th></tr></thead>
        <tbody>{hr.map((h) => <tr key={h.house}><td className="num">{h.house}</td><td>{signName(h.sign)}</td><td>{ruler(h)}</td><td className="num">{h.traditionalIn ?? '—'}</td></tr>)}</tbody>
      </table>
    </>
  );
}
