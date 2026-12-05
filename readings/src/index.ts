// Knowledge base: entries, key resolution, readings and the cross-system synthesis.
import { KbFile, LABELS, OPPOSITES, SYSTEMS, THEMES, type KbEntry, type Label, type Reading, type SystemId, type Theme } from './schema.js';
import { type Request, NUM_EN } from './rules.js';
import numerology from '../data/numerology.json' with { type: 'json' };
import matrix from '../data/matrix.json' with { type: 'json' };
import bazi from '../data/bazi.json' with { type: 'json' };
import western from '../data/western.json' with { type: 'json' };
import tuvi from '../data/tuvi.json' with { type: 'json' };
import enNumerology from '../data/en/numerology.json' with { type: 'json' };
import enMatrix from '../data/en/matrix.json' with { type: 'json' };
import enBazi from '../data/en/bazi.json' with { type: 'json' };
import enWestern from '../data/en/western.json' with { type: 'json' };
import enTuvi from '../data/en/tuvi.json' with { type: 'json' };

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

/** English texts by entry key (readings/data/en), the same title/summary/detail an entry has in Vietnamese. */
export type EnText = { title: string; summary: string; detail: string };
export const EN: Record<string, EnText> = { ...enNumerology, ...enMatrix, ...enBazi, ...enWestern, ...enTuvi } as Record<string, EnText>;
/** Values filled into templates come from the engines in Vietnamese; their English names for the English texts. */
const VAR_EN: Record<string, string> = {
  Mộc: 'Wood', Hỏa: 'Fire', Hoả: 'Fire', Thổ: 'Earth', Kim: 'Metal', Thủy: 'Water', Thuỷ: 'Water', 'Mộc, Hỏa': 'Wood, Fire',
  Mệnh: 'Self', 'Phụ mẫu': 'Parents', 'Phúc đức': 'Fortune', 'Điền trạch': 'Property', 'Quan lộc': 'Career', 'Nô bộc': 'Friends', 'Thiên di': 'Travel',
  'Tật ách': 'Health', 'Tài bạch': 'Wealth', 'Tử tức': 'Children', 'Phu thê': 'Spouse', 'Huynh đệ': 'Siblings',
  // Tử Vi areas ({area}), split on ", " like every value
  'bản thân': 'yourself', 'công việc': 'work', 'sự nghiệp': 'career', 'tiền bạc': 'money', 'tình cảm': 'love', 'hôn nhân': 'marriage', 'cha mẹ': 'parents',
  'người bề trên': 'people above you', 'đời sống tinh thần': 'your inner life', 'dòng họ': 'family roots', 'anh chị em': 'brothers and sisters', 'bạn thân': 'close friends',
  'nhà cửa': 'home', 'nơi ở': 'where you live', 'bạn bè': 'friends', 'đồng nghiệp': 'colleagues', 'giao tiếp': 'meeting people', 'môi trường bên ngoài': 'the outside world',
  'con cái': 'children', 'sự sáng tạo': 'creativity',
  vượng: 'strong', nhược: 'weak', 'Mũi tên': 'Arrow',
};
const enVars = (vars: Record<string, string | number>) => Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, typeof v === 'number' ? v : NUM_EN[String(v)] ?? String(v).split(', ').map((x) => VAR_EN[x] ?? x).join(', ')]));

export function read(requests: Request[], lang: 'vi' | 'en' = 'vi'): Reading[] {
  return requests.map((r) => {
    const entry = resolve(r.key);
    if (!entry) throw new Error(`kb: no entry or fallback for ${r.key}`);
    const en = lang === 'en' ? EN[entry.key] : undefined, vars = en ? enVars(r.vars) : r.vars, text = en ?? entry;
    return {
      system: r.system, requestedKey: r.key, entry, fallback: entry.key.endsWith('._fallback'), themes: r.themes, context: r.context,
      ...(r.contextEn ? { contextEn: r.contextEn } : {}),
      title: fill(text.title, vars), summary: fill(text.summary, vars), detail: fill(text.detail, vars),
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
