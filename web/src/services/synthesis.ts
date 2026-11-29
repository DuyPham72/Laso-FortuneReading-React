import type { ThemeSynthesis } from '@laso/readings';
import type { SystemId } from '@laso/readings/vocab';
import { RING_ORDER } from './systems';

/** How strongly one system's say on a theme is echoed by the others: the most systems sharing any one of its
 *  labels there (1 = it says this alone). 0 = no real reading, -1 = nothing at all. */
export function echo(t: ThemeSynthesis, s: SystemId): number {
  const real = (sys: SystemId) => (t.bySystem[sys] ?? []).filter((r) => !r.fallback);
  const mine = real(s);
  if (!mine.length) return (t.bySystem[s] ?? []).length ? 0 : -1;
  const labels = new Set(mine.flatMap((r) => r.entry.labels));
  let best = 1;
  for (const l of labels) best = Math.max(best, RING_ORDER.filter((o) => real(o).some((r) => r.entry.labels.includes(l))).length);
  return best;
}

/** Fill opacity of a drum cell for its echo level. */
export const echoOpacity = (e: number) => (e >= 3 ? 0.92 : e === 2 ? 0.58 : e === 1 ? 0.22 : e === 0 ? 0.1 : 0.04);
