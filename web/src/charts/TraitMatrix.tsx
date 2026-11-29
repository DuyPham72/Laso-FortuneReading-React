import type { CSSProperties } from 'react';
import type { Reading } from '@laso/readings';
import { RING_ORDER, SYSTEM_META } from '../services/systems';
import { traits, axisLeans } from '../services/synthesis';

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

/** Four MBTI-style axes: each system that speaks to an axis sits on the side its descriptions lean to
 *  (middle when it says both). The pole more systems lean to is set in bold. */
export function TraitAxes({ readings }: { readings: Reading[] }) {
  const axes = axisLeans(readings);
  return (
    <ul className="axes">
      {axes.map((ax) => {
        const left = ax.leans.filter((l) => l.lean < 0).length, right = ax.leans.filter((l) => l.lean > 0).length;
        const win = left > right ? 0 : right > left ? 1 : -1;
        const zone = (z: number) => ax.leans.filter((l) => l.lean === z).map((l) => <i key={l.system} className="axis-dot" style={sysVar(l.system)} title={SYSTEM_META[l.system].label} />);
        const say = ax.leans.length
          ? `${left} hệ thống nghiêng về ${ax.poles[0].name}, ${right} về ${ax.poles[1].name}${ax.leans.length - left - right ? `, ${ax.leans.length - left - right} ở giữa` : ''}`
          : 'chưa hệ thống nào nói tới';
        return (
          <li key={ax.id} className="axis" aria-label={`${ax.poles[0].name} hay ${ax.poles[1].name}: ${say}`}>
            <span className={`axis-pole${win === 0 ? ' win' : ''}`}><small>{ax.poles[0].letter}</small>{ax.poles[0].name}</span>
            <span className="axis-track" aria-hidden="true">
              <span className="axis-zone">{zone(-1)}</span>
              <span className="axis-zone mid">{zone(0)}</span>
              <span className="axis-zone">{zone(1)}</span>
            </span>
            <span className={`axis-pole end${win === 1 ? ' win' : ''}`}>{ax.poles[1].name}<small>{ax.poles[1].letter}</small></span>
          </li>
        );
      })}
    </ul>
  );
}
