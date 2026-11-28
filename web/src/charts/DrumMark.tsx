import { drumMark, featherPath, sunPath } from './drum';

/** The Laso mark (Ngọc Lũ drum face) in currentColor. */
export function DrumMark({ detail, className }: { detail: 'small' | 'medium' | 'full'; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      {drumMark(detail).map((p, i) => (p.stroke
        ? <path key={i} d={p.d} fill="none" stroke="currentColor" strokeWidth={p.stroke} strokeLinejoin="round" />
        : <path key={i} d={p.d} fill="currentColor" />))}
    </svg>
  );
}

/** The drum's 14-ray star with lông công between the rays, for chart centres. */
export function DrumSun({ cx, cy, rOut, rIn, fill = 'var(--sun)' }: { cx: number; cy: number; rOut: number; rIn: number; fill?: string }) {
  return (
    <g>
      <path d={sunPath(cx, cy, rOut, rIn)} fill={fill} />
      <path d={featherPath(cx, cy, rOut, rIn)} fill="none" stroke={fill} strokeWidth={Math.max(1, rOut * 0.03)} strokeLinejoin="round" />
    </g>
  );
}
