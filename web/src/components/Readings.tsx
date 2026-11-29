import type { CSSProperties } from 'react';
import { LABELS } from '@laso/readings/vocab';
import type { Reading } from '@laso/readings';
import { SYSTEM_META } from '../services/systems';

// The practical sentence of a reading ("Điều nên tập: …", "Bài học là …") is lifted out as its takeaway.
const TAKEAWAY = /(?:Điều nên (?:tập|làm|nhớ)\s*:\s*|Bài học (?:xuyên suốt |lớn |thường )?là\s+)([^.]*\.)/;
function splitDetail(detail: string) {
  const m = TAKEAWAY.exec(detail);
  if (!m) return { explain: detail, takeaway: null };
  const takeaway = m[1]!.charAt(0).toUpperCase() + m[1]!.slice(1);
  const explain = (detail.slice(0, m.index) + detail.slice(m.index + m[0].length)).replace(/\s{2,}/g, ' ').trim();
  return { explain, takeaway };
}

/** A small sprout: "something to grow". Drawn, one stroke weight. */
const Sprout = () => (
  <svg className="takeaway-icon" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 17V9M10 11c0-3.5-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5Zm0-2c0-3 2-4.5 5-4.5 0 3-2 4.5-5 4.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Reading list: each reading is a band tinted with its system's hue; the summary leads, the takeaway stands
 *  out, and the longer explanation opens on demand. */
export function Readings({ items, showSystem = false }: { items: Reading[]; showSystem?: boolean }) {
  if (!items.length) return <p className="hint">Chưa có luận giải cho phần này.</p>;
  return (
    <ul className="readings">
      {items.map((r, i) => {
        const { explain, takeaway } = splitDetail(r.detail);
        const meta = [showSystem ? SYSTEM_META[r.system].label : '', r.context !== r.title ? r.context : ''].filter(Boolean);
        return (
          <li className="reading" key={`${r.requestedKey}-${i}`} style={{ '--sys': SYSTEM_META[r.system].color } as CSSProperties}>
            <h3><span className="dot" aria-hidden="true" />{r.title}</h3>
            {meta.length > 0 && <div className="ctx">{meta.map((m, k) => <span key={k} className={k === 0 && showSystem ? 'ctx-sys' : ''}>{m}</span>)}</div>}
            <p className="reading-summary">{r.summary}</p>
            {r.fallback ? <p className="pending">Phần luận giải chi tiết đang được soạn.</p> : (
              <>
                {takeaway && <p className="takeaway"><Sprout /><span><b>Gợi ý cho bạn</b>{takeaway}</span></p>}
                {explain && (
                  <details className="reading-more">
                    <summary>Giải thích</summary>
                    <p>{explain}</p>
                  </details>
                )}
              </>
            )}
            {r.entry.labels.length > 0 && (
              <div className="reading-labels">{r.entry.labels.map((l) => <span className="label" key={l}>{LABELS[l]}</span>)}</div>
            )}
          </li>
        );
      })}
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
