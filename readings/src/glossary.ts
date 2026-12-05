// Beginner glossary for Tử Vi (zod-free; imported by the UI). Content rules are checked in glossary.test.ts.
import data from '../data/tuvi-glossary.json' with { type: 'json' };
import en from '../data/tuvi-glossary.en.json' with { type: 'json' };

export interface PalaceInfo { name: string; area: string; plain: string; detail: string }
export const TUVI_GLOSSARY = data as {
  source: string; license_note: string;
  palaces: Record<string, PalaceInfo>;
  terms: { id: string; term: string; plain: string }[];
  brightness: Record<string, string>;
  starKinds: Record<string, string>;
  stars: Record<string, string>;
};

/** The same glossary in plain English, plus English star names keyed by the lower-case Vietnamese name. */
export const TUVI_GLOSSARY_EN = en as typeof TUVI_GLOSSARY & { names: Record<string, string> };
/** English name of a star from its Vietnamese name; a yearly star ("Lưu …") becomes "Y. …". */
export const starEn = (vi: string): string => TUVI_GLOSSARY_EN.names[vi.toLowerCase()] ?? (vi.startsWith('Lưu ') ? `Y. ${starEn(vi.slice(4))}` : vi);

/** Plain-language line for a star: its own line, or the meaning of its group. */
export const starPlain = (key: string, kind: number, g: typeof TUVI_GLOSSARY = TUVI_GLOSSARY) => g.stars[key] ?? g.starKinds[String(kind)] ?? '';
