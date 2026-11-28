// Offline place search. Data: GeoNames (CC-BY 4.0), built by scripts/build-places.mjs. Lazy-loaded.
export interface Place { name: string; label: string; lat: number; lon: number; country: 'VN' | 'other'; zone?: string }
type Row = [name: string, keys: string, lat: number, lon: number, label: string, zone: string];

export const fold = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

let cache: Promise<{ row: Row; vn: boolean }[]> | undefined;
const load = () =>
  (cache ??= Promise.all([import('./data/places-vn.json'), import('./data/places-world.json')]).then(([v, w]) => [
    ...(v.default as Row[]).map((row) => ({ row, vn: true })),
    ...(w.default as Row[]).map((row) => ({ row, vn: false })),
  ]));

const toPlace = ({ row, vn }: { row: Row; vn: boolean }): Place => ({
  name: row[0], label: row[4], lat: row[2], lon: row[3], country: vn ? 'VN' : 'other', ...(row[5] ? { zone: row[5] } : {}),
});

/** Accent-insensitive prefix search; Vietnamese places rank first, then exact > word-prefix matches. */
export async function searchPlaces(query: string, limit = 10): Promise<Place[]> {
  const q = fold(query);
  if (!q) return [];
  const scored: { s: number; e: { row: Row; vn: boolean } }[] = [];
  for (const e of await load()) {
    let best = 0;
    for (const k of e.row[1].split('|')) {
      if (k === q) best = Math.max(best, 3);
      else if (k.startsWith(q)) best = Math.max(best, 2);
      else if (k.includes(` ${q}`)) best = Math.max(best, 1);
    }
    if (best) scored.push({ s: best + (e.vn ? 10 : 0), e });
  }
  return scored.sort((a, b) => b.s - a.s).slice(0, limit).map((x) => toPlace(x.e));
}
