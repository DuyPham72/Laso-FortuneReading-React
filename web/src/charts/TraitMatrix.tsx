import type { CSSProperties } from 'react';
import type { Reading } from '@laso/readings';
import { RING_ORDER, SYSTEM_META } from '../services/systems';
import { traits, twoSides } from '../services/synthesis';

const SHORT: Record<string, string> = { tuvi: 'Tử Vi', western: 'Sao', numerology: 'Số', matrix: 'Ma trận', bazi: 'Bát Tự' };
const MAX_ROWS = 8;

/** "Nét nổi bật": the traits two or more systems give this person, one row each, a filled dot per system
 *  that says it, strongest agreement first; then the pairs where the systems pull opposite ways. */
export function TraitMatrix({ readings }: { readings: Reading[] }) {
  const rows = traits(readings).slice(0, MAX_ROWS);
  const sides = twoSides(readings);
  const names = (ss: readonly string[]) => ss.map((s) => SYSTEM_META[s as keyof typeof SYSTEM_META].label).join(', ');
  return (
    <div className="traits">
      {rows.length ? (
        <table className="trait-table">
          <caption className="visually-hidden">Các nét được từ hai hệ thống trở lên nhắc tới</caption>
          <thead>
            <tr>
              <th scope="col" className="trait-name">Nét</th>
              {RING_ORDER.map((s) => <th scope="col" key={s} style={{ '--c': SYSTEM_META[s].color } as CSSProperties}><i className="dot" aria-hidden="true" /><span>{SHORT[s]}</span></th>)}
              <th scope="col" className="trait-n"><span className="visually-hidden">Số hệ thống</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.label} className={t.systems.length >= 3 ? 'strong' : ''}>
                <th scope="row" className="trait-name">{t.text}</th>
                {RING_ORDER.map((s) => {
                  const has = t.systems.includes(s);
                  return <td key={s} style={{ '--c': SYSTEM_META[s].color } as CSSProperties}>{has ? <i className="trait-dot" /> : <i className="trait-none" />}<span className="visually-hidden">{has ? `${SYSTEM_META[s].label}: có` : `${SYSTEM_META[s].label}: không`}</span></td>;
                })}
                <td className="trait-n">{t.systems.length}/5</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="hint">Chưa có nét nào được hai hệ thống cùng nhắc tới.</p>}
      {sides.length > 0 && (
        <div className="two-sides">
          <h3>Hai mặt trong bạn</h3>
          <ul>
            {sides.map(([a, b]) => (
              <li key={a.label}><b>{a.text}</b> <span className="muted">({names(a.systems)})</span><span className="vs" aria-label="nhưng cũng">⟷</span><b>{b.text}</b> <span className="muted">({names(b.systems)})</span></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
