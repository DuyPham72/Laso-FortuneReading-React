import type { Reading, ThemeSynthesis } from '@laso/readings';
import { LABELS, type Label, type SystemId } from '@laso/readings/vocab';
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

/** The four familiar MBTI-style axes, each pole made of the labels that describe it. Not an MBTI test: it only
 *  shows which way the systems' own descriptions lean. */
export const AXES: { id: string; poles: [{ name: string; letter: string; labels: Label[] }, { name: string; letter: string; labels: Label[] }] }[] = [
  { id: 'ei', poles: [{ name: 'Hướng ngoại', letter: 'E', labels: ['sociable', 'expressive', 'connect'] }, { name: 'Hướng nội', letter: 'I', labels: ['reserved', 'reflect'] }] },
  { id: 'sn', poles: [{ name: 'Giác quan', letter: 'S', labels: ['practical'] }, { name: 'Trực giác', letter: 'N', labels: ['intuitive', 'idealistic', 'creative'] }] },
  { id: 'tf', poles: [{ name: 'Lý trí', letter: 'T', labels: ['analytical', 'independent'] }, { name: 'Cảm xúc', letter: 'F', labels: ['caring', 'sensitive', 'harmonious'] }] },
  { id: 'jp', poles: [{ name: 'Nguyên tắc', letter: 'J', labels: ['disciplined', 'cautious', 'responsible', 'steady'] }, { name: 'Linh hoạt', letter: 'P', labels: ['free', 'adventurous', 'change'] }] },
];

/** Each system's lean on each axis: -1 first pole, +1 second, 0 both; systems saying neither are left out. */
export function axisLeans(readings: Reading[]) {
  const real = readings.filter((r) => !r.fallback);
  return AXES.map((ax) => {
    const leans = RING_ORDER.flatMap((s) => {
      const mine = new Set(real.filter((r) => r.system === s).flatMap((r) => r.entry.labels));
      const a = ax.poles[0].labels.filter((l) => mine.has(l)).length, b = ax.poles[1].labels.filter((l) => mine.has(l)).length;
      if (!a && !b) return [];
      return [{ system: s, lean: a && !b ? -1 : b && !a ? 1 : 0 }];
    });
    return { ...ax, leans };
  });
}
