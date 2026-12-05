import type { CSSProperties } from 'react';
import { LABELS } from '@laso/readings/vocab';
import { t, label, LANG } from '../services/i18n';
import type { Reading } from '@laso/readings';
import { SYSTEM_META } from '../services/systems';
import { readingMark, type ReadingMark } from '../services/readingMark';
import { Picto, hasPicto } from './Pictos';
import { TarotIcon } from './TarotIcon';
import { DrumMark } from '../charts/DrumMark';

// The practical sentence of a reading ("Điều nên tập: …", "Bài học là …") is lifted out as its takeaway.
const TAKEAWAY = /(?:Điều nên (?:tập|làm|nhớ)\s*:\s*|Bài học (?:xuyên suốt |lớn |thường )?là\s+|Try this\s*:\s*|The lesson is\s+)([^.]*\.)/;
function splitDetail(detail: string) {
  const m = TAKEAWAY.exec(detail);
  if (!m) return { explain: detail, takeaway: null };
  const takeaway = m[1]!.charAt(0).toUpperCase() + m[1]!.slice(1);
  const explain = (detail.slice(0, m.index) + detail.slice(m.index + m[0].length)).replace(/\s{2,}/g, ' ').trim();
  return { explain, takeaway };
}

// The technical label under the plain heading: the reading's title and its context, without repeating
// one inside the other ("Số Sứ mệnh 3" inside "Số Sứ mệnh 3: Người truyền cảm hứng" shows once; the more
// specific "Thất sát (hãm) tại cung Mệnh" replaces "Thất Sát tại cung Mệnh").
const words = (s: string) => new Set(s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean));
const within = (a: Set<string>, b: Set<string>) => [...a].every((w) => b.has(w));
export function termLine(title: string, context: string) {
  if (!context || context === title) return title;
  const t = words(title), c = words(context);
  if (within(c, t)) return title;
  if (within(t, c)) return context;
  return `${title} · ${context}`;
}

// matrix energies: the Rider–Waite card itself behind the reading (1909, public domain; energy 22 = the Fool)
const markBig = (m: ReadingMark) => (m.kind === 'arrow' ? <ArrowGlyph {...m} /> : m.kind === 'tarot' ? <img src={`/tarot/e${m.energy}.webp`} alt="" loading="lazy" decoding="async" /> : m.kind === 'icon' && hasPicto(m.mark) ? <Picto name={m.mark} /> : m.kind === 'num' || m.kind === 'glyph' ? m.mark : <DrumMark detail="medium" />);
const markSmall = (m: ReadingMark) => (m.kind === 'arrow' ? <ArrowGlyph {...m} /> : m.kind === 'tarot' ? <TarotIcon energy={m.energy} framed={false} /> : m.kind === 'icon' && hasPicto(m.badge) ? <Picto name={m.badge} /> : m.kind === 'num' || m.kind === 'glyph' ? m.badge : <DrumMark detail="small" />);

/** A Thần số học arrow drawn on the 3×3 chart as the app lays it out (3 6 9 / 2 5 8 / 1 4 7): the three cells it
 *  joins, the line through them pointing from the first number to the last; dashed when the arrow is empty. */
function ArrowGlyph({ digits, empty }: { digits: number[]; empty: boolean }) {
  const at = (d: number) => ({ x: 5 + Math.floor((d - 1) / 3) * 7, y: 19 - ((d - 1) % 3) * 7 });
  const a = at(digits[0]!), b = at(digits[2]!), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / l, uy = (b.y - a.y) / l;
  const tip = { x: b.x + ux * 2.6, y: b.y + uy * 2.6 }, head = (s: number) => `${tip.x - ux * 3.4 + s * uy * 2.4},${tip.y - uy * 3.4 - s * ux * 2.4}`;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => { const p = at(d), on = digits.includes(d); return <circle key={d} cx={p.x} cy={p.y} r={on ? 1.7 : 1} fill={on && !empty ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={on ? 1 : 0.7} opacity={on ? 1 : 0.45} />; })}
      <path d={`M${a.x - ux * 1.5} ${a.y - uy * 1.5}L${tip.x} ${tip.y}M${head(1)}L${tip.x} ${tip.y}L${head(-1)}`} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={empty ? '2 1.6' : undefined} />
    </svg>
  );
}

/** A small sprout: "something to grow". Drawn, one stroke weight. */
const Sprout = () => (
  <svg className="takeaway-icon" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M10 17V9M10 11c0-3.5-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5Zm0-2c0-3 2-4.5 5-4.5 0 3-2 4.5-5 4.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Reading list: each reading is a band tinted with its system's hue. The plain-language summary is the heading;
 *  the technical name (star, number, energy…) sits on the line under it for those who know the terms; the
 *  takeaway stands out, and the longer explanation opens on demand. */
export function Readings({ items, showSystem = false }: { items: Reading[]; showSystem?: boolean }) {
  if (!items.length) return <p className="hint">{t('Chưa có luận giải cho phần này.', 'No reading for this part yet.')}</p>;
  return (
    <ul className="readings">
      {items.map((r, i) => {
        const { explain, takeaway } = splitDetail(r.detail);
        const term = termLine(r.title, LANG === 'en' ? (r.contextEn ?? '') : r.context);
        const mk = readingMark(r.requestedKey);
        return (
          <li className={`reading mk-${mk.kind}${i === 0 ? ' first' : ''}`} key={`${r.requestedKey}-${i}`} style={{ '--sys': SYSTEM_META[r.system].color } as CSSProperties}>
            {/* the reading's symbol: a large faint mark behind the card, a small badge beside the heading */}
            <span className="reading-mark" aria-hidden="true">{markBig(mk)}</span>
            <h3><span className="reading-badge" aria-hidden="true">{markSmall(mk)}</span><span>{r.summary}</span></h3>
            <div className="ctx">{showSystem && <span className="ctx-sys">{SYSTEM_META[r.system].label}</span>}<span className="ctx-term">{term}</span></div>
            {r.fallback ? <p className="pending">{t('Phần luận giải chi tiết đang được soạn.', 'The full reading is being written.')}</p> : (
              <>
                {takeaway && <p className="takeaway"><Sprout /><span><b>{t('Lời khuyên', 'Advice')}</b>{takeaway}</span></p>}
                {explain && (
                  <details className="reading-more">
                    <summary>{t('Giải thích', 'Explanation')}</summary>
                    <p>{explain}</p>
                  </details>
                )}
              </>
            )}
            {showSystem && r.entry.labels.length > 0 && (
              <div className="reading-labels">{r.entry.labels.map((l) => <span className="label" key={l}>{label(l, LABELS[l])}</span>)}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** "Cách tính" box: the method lines behind a chart. */
export function HowBox({ lines, title = t('Cách tính', 'How it is calculated') }: { lines: string[]; title?: string }) {
  return (
    <details className="how">
      <summary>{title}</summary>
      <ul>{lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
    </details>
  );
}
