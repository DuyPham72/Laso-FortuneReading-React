// Knowledge base: entries, key resolution, readings and the cross-system synthesis.
import { KbFile, LABELS, OPPOSITES, SYSTEMS, THEMES, type KbEntry, type Label, type Reading, type SystemId, type Theme } from './schema.js';
import { type Request } from './rules.js';
import numerology from '../data/numerology.json' with { type: 'json' };
import matrix from '../data/matrix.json' with { type: 'json' };
import bazi from '../data/bazi.json' with { type: 'json' };
import western from '../data/western.json' with { type: 'json' };
import tuvi from '../data/tuvi.json' with { type: 'json' };

export * from './schema.js';
export * from './rules.js';

export const ENTRIES: KbEntry[] = [numerology, matrix, bazi, western, tuvi].flatMap((f) => KbFile.parse(f).entries);
const BY_KEY = new Map(ENTRIES.map((e) => [e.key, e]));

/** Lookup chain: exact key, then shorter prefixes, then "<prefix>._fallback" from longest to shortest. */
export function resolve(key: string): KbEntry | undefined {
  const parts = key.split('.');
  const prefixes = Array.from({ length: parts.length - 1 }, (_, i) => parts.slice(0, parts.length - 1 - i).join('.'));
  for (const k of [key, ...prefixes.filter((p) => p.includes('.'))]) { const e = BY_KEY.get(k); if (e) return e; }
  for (const p of [key, ...prefixes]) { const e = BY_KEY.get(`${p}._fallback`); if (e) return e; }
  return undefined;
}

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

export function read(requests: Request[]): Reading[] {
  return requests.map((r) => {
    const entry = resolve(r.key);
    if (!entry) throw new Error(`kb: no entry or fallback for ${r.key}`);
    return {
      system: r.system, requestedKey: r.key, entry, fallback: entry.key.endsWith('._fallback'), themes: r.themes, context: r.context,
      title: fill(entry.title, r.vars), summary: fill(entry.summary, r.vars), detail: fill(entry.detail, r.vars),
    };
  });
}

export interface ThemeSynthesis {
  theme: Theme;
  title: string;
  bySystem: Partial<Record<SystemId, Reading[]>>;
  /** Labels found in readings of ≥ 3 different systems. */
  convergent: { label: Label; text: string; systems: SystemId[] }[];
  /** Opposite labels both present (each side from at least one system). */
  divergent: { a: { label: Label; text: string; systems: SystemId[] }; b: { label: Label; text: string; systems: SystemId[] } }[];
}


/** Group readings by theme and flag agreement/disagreement using the controlled labels. No scores. */
export function synthesize(readings: Reading[]): ThemeSynthesis[] {
  return (Object.keys(THEMES) as Theme[]).map((theme) => {
    const inTheme = readings.filter((r) => r.themes.includes(theme) && !r.fallback);
    const bySystem: ThemeSynthesis['bySystem'] = {};
    for (const r of readings.filter((x) => x.themes.includes(theme))) (bySystem[r.system] ??= []).push(r);
    const systemsWith = (l: Label) => (Object.keys(SYSTEMS) as SystemId[]).filter((s) => inTheme.some((r) => r.system === s && r.entry.labels.includes(l)));
    const side = (l: Label) => ({ label: l, text: LABELS[l], systems: systemsWith(l) });
    const convergent = (Object.keys(LABELS) as Label[]).map(side).filter((x) => x.systems.length >= 3);
    const divergent = OPPOSITES.map(([a, b]) => ({ a: side(a), b: side(b) })).filter((d) => d.a.systems.length && d.b.systems.length);
    return { theme, title: THEMES[theme], bySystem, convergent, divergent };
  });
}
