import type { Reading, ThemeSynthesis } from '@laso/readings';
import { LABELS, OPPOSITES, type Label, type SystemId } from '@laso/readings/vocab';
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

export interface Trait { label: Label; text: string; systems: SystemId[] }

/** The person's traits across every theme: each label with the systems that give it, strongest first. */
export function traits(readings: Reading[]): Trait[] {
  const real = readings.filter((r) => !r.fallback);
  return (Object.keys(LABELS) as Label[])
    .map((label) => ({ label, text: LABELS[label], systems: RING_ORDER.filter((s) => real.some((r) => r.system === s && r.entry.labels.includes(label))) }))
    .filter((t) => t.systems.length >= 2)
    .sort((a, b) => b.systems.length - a.systems.length);
}

/** Opposite pairs where both sides are said by some system, across every theme. */
export function twoSides(readings: Reading[]) {
  const real = readings.filter((r) => !r.fallback);
  const side = (l: Label): Trait => ({ label: l, text: LABELS[l], systems: RING_ORDER.filter((s) => real.some((r) => r.system === s && r.entry.labels.includes(l))) });
  return OPPOSITES.map(([a, b]) => [side(a), side(b)] as const).filter(([a, b]) => a.systems.length && b.systems.length);
}
