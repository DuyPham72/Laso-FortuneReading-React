import { LABELS } from '@laso/readings/vocab';
import type { Reading } from '@laso/readings';
import { useState, type ReactNode } from 'react';
import { SYSTEM_META } from '../services/systems';
import { useIsPhone } from '../services/useIsPhone';

const PHONE_FIRST = 3;

/** Reading list: each reading sits next to its context (the computed value it came from).
 *  On phones: title and summary first, the paragraph behind "Đọc thêm", and only the first few readings. */
export function Readings({ items, showSystem = false }: { items: Reading[]; showSystem?: boolean }) {
  const phone = useIsPhone();
  const [all, setAll] = useState(false);
  if (!items.length) return <p className="hint">Chưa có luận giải cho phần này.</p>;
  const shown = phone && !all ? items.slice(0, PHONE_FIRST) : items;
  return (
    <>
      <ul className="readings">
        {shown.map((r, i) => {
          const more = <>
            {r.fallback ? <p className="pending">Phần luận giải chi tiết đang được soạn.</p> : <p className="detail">{r.detail}</p>}
            {r.entry.labels.length > 0 && (
              <div className="reading-labels">{r.entry.labels.map((l) => <span className="label" key={l}>{LABELS[l]}</span>)}</div>
            )}
          </>;
          return (
            <li className="reading" key={`${r.requestedKey}-${i}`}>
              <span className="dot" style={{ background: SYSTEM_META[r.system].color }} aria-hidden="true" />
              <div>
                <h3>{r.title}</h3>
                <div className="ctx">{[showSystem ? SYSTEM_META[r.system].label : '', r.context !== r.title ? r.context : ''].filter(Boolean).join(' · ')}</div>
                <p>{r.summary}</p>
                {phone ? <details className="more"><summary>Đọc thêm</summary>{more}</details> : more}
              </div>
            </li>
          );
        })}
      </ul>
      {shown.length < items.length && (
        <button type="button" className="btn show-more" onClick={() => setAll(true)}>Xem thêm {items.length - shown.length} luận giải</button>
      )}
    </>
  );
}

/** A secondary section: a heading on wide screens, a tap-to-open section on phones.
 *  `heading={false}` shows no heading on wide screens (for tool rows). */
export function Fold({ title, heading = true, children }: { title: string; heading?: boolean; children: ReactNode }) {
  const phone = useIsPhone();
  if (!phone) return <>{heading && <h3 className="section-title">{title}</h3>}{children}</>;
  return <details className="how fold"><summary>{title}</summary>{children}</details>;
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
