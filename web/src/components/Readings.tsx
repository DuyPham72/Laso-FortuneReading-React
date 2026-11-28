import { LABELS } from '@laso/readings/vocab';
import type { Reading } from '@laso/readings';
import { SYSTEM_META } from '../services/systems';

/** Reading list: each reading sits next to its context (the computed value it came from). */
export function Readings({ items, showSystem = false }: { items: Reading[]; showSystem?: boolean }) {
  if (!items.length) return <p className="hint">Chưa có luận giải cho phần này.</p>;
  return (
    <ul className="readings">
      {items.map((r, i) => (
        <li className="reading" key={`${r.requestedKey}-${i}`}>
          <span className="dot" style={{ background: SYSTEM_META[r.system].color }} aria-hidden="true" />
          <div>
            <h3>{r.title}</h3>
            <div className="ctx">{[showSystem ? SYSTEM_META[r.system].label : '', r.context !== r.title ? r.context : ''].filter(Boolean).join(' · ')}</div>
            <p>{r.summary}</p>
            {r.fallback ? <p className="pending">Phần luận giải chi tiết đang được soạn.</p> : <p className="detail">{r.detail}</p>}
            {r.entry.labels.length > 0 && (
              <div className="reading-labels">{r.entry.labels.map((l) => <span className="label" key={l}>{LABELS[l]}</span>)}</div>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** "Cách tính" box: the method lines behind a chart. */
export function HowBox({ lines, title = 'Cách tính' }: { lines: string[]; title?: string }) {
  return (
    <details className="how">
      <summary>{title}</summary>
      <ul>{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
    </details>
  );
}
