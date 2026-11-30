import { drumMark, sunPath } from './drum';

/** The NurtuRealm mark (Ngọc Lũ drum face) in currentColor. */
export function DrumMark({ detail, className }: { detail: 'small' | 'medium' | 'full'; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      {drumMark(detail).map((p, i) => (p.stroke
        ? <path key={i} d={p.d} fill="none" stroke="currentColor" strokeWidth={p.stroke} strokeLinejoin="round" />
        : <path key={i} d={p.d} fill="currentColor" />))}
    </svg>
  );
}

/** The drum's 14-ray star, for chart centres. */
export function DrumSun({ cx, cy, rOut, rIn, fill = 'var(--sun)' }: { cx: number; cy: number; rOut: number; rIn: number; fill?: string }) {
  return <path d={sunPath(cx, cy, rOut, rIn)} fill={fill} />;
}
