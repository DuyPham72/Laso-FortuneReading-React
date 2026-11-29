import type { CSSProperties } from 'react';
import type { Reading } from '@laso/readings';
import { RING_ORDER, SYSTEM_META } from '../services/systems';
import { traits } from '../services/synthesis';

const SHORT: Record<string, string> = { tuvi: 'Tử Vi', western: 'Sao', numerology: 'Số', matrix: 'Ma trận', bazi: 'Bát Tự' };
const MAX_ROWS = 6;
const sysVar = (s: string) => ({ '--c': SYSTEM_META[s as keyof typeof SYSTEM_META].color }) as CSSProperties;

/** The traits two or more systems give this person: one row each, a filled dot per system, strongest first. */
export function TraitMatrix({ readings }: { readings: Reading[] }) {
  const rows = traits(readings).slice(0, MAX_ROWS);
  if (!rows.length) return <p className="hint">Chưa có nét nào được hai hệ thống cùng nhắc tới.</p>;
  return (
    <table className="trait-table">
      <caption className="visually-hidden">Các nét được từ hai hệ thống trở lên nhắc tới</caption>
      <thead>
        <tr>
          <th scope="col" className="trait-name"><span className="visually-hidden">Nét</span></th>
          {RING_ORDER.map((s) => <th scope="col" key={s} style={sysVar(s)}><i className="dot" aria-hidden="true" /><span>{SHORT[s]}</span></th>)}
          <th scope="col" className="trait-n"><span className="visually-hidden">Số hệ thống</span></th>
        </tr>
      </thead>
      <tbody>
        {rows.map((t) => (
          <tr key={t.label} className={t.systems.length >= 3 ? 'strong' : ''}>
            <th scope="row" className="trait-name">{t.text}</th>
            {RING_ORDER.map((s) => {
              const has = t.systems.includes(s);
              return <td key={s} style={sysVar(s)}><i className={has ? 'trait-dot' : 'trait-none'} /><span className="visually-hidden">{SYSTEM_META[s].label}: {has ? 'có' : 'không'}</span></td>;
            })}
            <td className="trait-n">{t.systems.length}/5</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
