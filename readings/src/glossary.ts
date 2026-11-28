// Beginner glossary for Tử Vi (zod-free; imported by the UI). Content rules are checked in glossary.test.ts.
import data from '../data/tuvi-glossary.json' with { type: 'json' };

export interface PalaceInfo { name: string; area: string; plain: string; detail: string }
export const TUVI_GLOSSARY = data as {
  source: string; license_note: string;
  palaces: Record<string, PalaceInfo>;
  terms: { id: string; term: string; plain: string }[];
  brightness: Record<string, string>;
  starKinds: Record<string, string>;
  stars: Record<string, string>;
};

/** Plain-language line for a star: its own line, or the meaning of its group. */
export const starPlain = (key: string, kind: number) => TUVI_GLOSSARY.stars[key] ?? TUVI_GLOSSARY.starKinds[String(kind)] ?? '';
