import { z } from 'zod';
import { THEMES, LABELS, SYSTEMS, type Theme, type Label, type SystemId } from './vocab.js';
export * from './vocab.js';

const ThemeZ = z.enum(Object.keys(THEMES) as [Theme, ...Theme[]]);

const LabelZ = z.enum(Object.keys(LABELS) as [Label, ...Label[]]);



export const KbEntry = z.object({
  id: z.string().regex(/^[a-z0-9_.:-]+$/),
  system: z.enum(Object.keys(SYSTEMS) as [SystemId, ...SystemId[]]),
  school: z.string(),
  /** Lookup key, e.g. "tuvi.star.tu_vi.menh.mieu". A key ending in "._fallback" is a family fallback. */
  key: z.string().regex(/^[a-z0-9_.:-]+$/),
  title: z.string().min(1),
  summary: z.string().min(1).max(300),
  detail: z.string().min(1).max(2000),
  tone: z.enum(['neutral', 'supportive', 'challenge']),
  labels: z.array(LabelZ).max(4),
  source: z.string().min(1),
  license_note: z.string().min(1),
  status: z.enum(['draft', 'reviewed']),
});
export type KbEntry = z.infer<typeof KbEntry>;

export const KbFile = z.object({ system: z.string(), entries: z.array(KbEntry) });

/** One reading shown to the user. Templates in title/summary/detail use {name} placeholders. */
export interface Reading {
  system: SystemId;
  requestedKey: string;
  entry: KbEntry;
  /** True when no specific entry exists and a family fallback was used. */
  fallback: boolean;
  themes: Theme[];
  /** Short context shown with the reading, e.g. "Mặt Trời ở Sư Tử" (Vietnamese; the app also matches on it). */
  context: string;
  /** The same context in English, where the rules give one. */
  contextEn?: string;
  title: string;
  summary: string;
  detail: string;
}

export { ThemeZ };
