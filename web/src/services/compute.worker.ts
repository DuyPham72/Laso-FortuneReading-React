// Runs every engine off the main thread. Input is untrusted (form or URL fragment): normalizeBirth validates it.
import { normalizeBirth, type BirthInput, type BirthMoment } from '@laso/engines/time';
import { numerology, type NumerologyResult, type NumerologyInput } from '@laso/engines/numerology';
import { destinyMatrix, type MatrixResult } from '@laso/engines/matrix';
import { bazi, type BaziResult } from '@laso/engines/bazi';
import { westernChart, type WesternResult, type WesternOptions } from '@laso/engines/western';
import { tuvi, type TuviResult, type TuviOptions } from '@laso/engines/tuvi';
import { read, synthesize, numerologyRequests, matrixRequests, matrixZoneRequests, MATRIX_ZONES, baziRequests, baziPillarRequests, numerologyGridRequests, matrixYearRequests, westernRequests, westernMoreRequests, tuviRequests, type Reading, type ThemeSynthesis } from '@laso/readings';

export interface ComputeRequest {
  input: BirthInput;
  /** Hour branch (0 = Tý … 11 = Hợi) chosen for Tử Vi when the birth time is unknown. */
  tuviHour?: number;
  western?: WesternOptions;
  tuviOptions?: TuviOptions;
  numerologyOptions?: NumerologyInput['options'];
  forYear: number;
  /** Language of the reading texts. */
  lang?: 'vi' | 'en';
}
export interface ComputeResult {
  moment: BirthMoment;
  numerology: NumerologyResult | null;
  matrix: MatrixResult;
  bazi: BaziResult;
  western: WesternResult;
  tuvi: TuviResult | null;
  readings: Reading[];
  /** Destiny Matrix readings grouped by zone / line (id → readings, one per point). */
  matrixZones: Record<string, Reading[]>;
  /** The deeper Western readings (houses, aspects, Jupiter and Saturn, nodes, MC…), shown in its tab, not in the synthesis. */
  westernMore: Reading[];
  /** Bát Tự: the reading of each pillar's ten god (year, month, hour), shown with the chosen pillar. */
  baziPillars: Record<string, Reading[]>;
  /** Thần số học: arrows and repeated numbers of each chart (ngày sinh, tên, tổng hợp), shown under the chart chosen. */
  numerologyGrids: Record<'birth' | 'name' | 'combined', Reading[]> | null;
  synthesis: ThemeSynthesis[];
}
export type WorkerReply = { ok: true; result: ComputeResult } | { ok: false; error: string };

function compute(req: ComputeRequest): ComputeResult {
  const moment = normalizeBirth(req.input);
  const birth = moment.civil;
  const L = req.lang ?? 'vi';
  const name = moment.input.name?.trim();
  const num = name ? numerology({ fullName: name, birth, forYear: req.forYear, ...(req.forYear === new Date().getFullYear() ? { forMonth: new Date().getMonth() + 1 } : {}), ...(req.numerologyOptions ? { options: req.numerologyOptions } : {}) }) : null;
  const mat = destinyMatrix({ birth });
  const bz = bazi(moment, { forYear: req.forYear });
  const we = westernChart(moment, req.western ?? {});
  let tv: TuviResult | null = null;
  if (moment.timeKnown) tv = tuvi(moment, { ...req.tuviOptions, forYear: req.forYear });
  else if (req.tuviHour !== undefined) {
    const withHour = normalizeBirth({ ...moment.input, time: { h: 2 * req.tuviHour, mi: 0 } });
    tv = tuvi(withHour, { ...req.tuviOptions, forYear: req.forYear });
  }
  const requests = [
    ...(num ? numerologyRequests(num) : []), ...matrixRequests(mat), ...baziRequests(bz), ...matrixYearRequests(mat, req.forYear, birth.y), ...westernRequests(we), ...(tv ? tuviRequests(tv) : []),
  ];
  const readings = read(requests, L);
  const matrixZones = Object.fromEntries(MATRIX_ZONES.map((z) => [z.id, read(matrixZoneRequests(mat, z), L)]));
  const westernMore = read(westernMoreRequests(we), L);
  const baziPillars = Object.fromEntries(Object.entries(baziPillarRequests(bz)).map(([k, v]) => [k, read(v, L)]));
  // The drum reads every reading the tabs show. Agreement counts systems, not readings, so a system with more readings
  // cannot agree with itself; label-less readings (generational planets, Lilith) say nothing to compare and stay out.
  const seen = new Set(readings.map((r) => r.requestedKey));
  const extra = [...westernMore, ...Object.values(baziPillars).flat(), ...Object.values(matrixZones).flat()]
    .filter((r) => r.entry.labels.length && !seen.has(r.requestedKey) && seen.add(r.requestedKey));
  return { moment, numerology: num, matrix: mat, bazi: bz, western: we, tuvi: tv, readings, matrixZones, westernMore, baziPillars, numerologyGrids: num ? { birth: read(numerologyGridRequests(num, 'birth'), L), name: read(numerologyGridRequests(num, 'name'), L), combined: read(numerologyGridRequests(num, 'combined'), L) } : null, synthesis: synthesize([...readings, ...extra]) };
}

self.onmessage = (e: MessageEvent<ComputeRequest>) => {
  try {
    self.postMessage({ ok: true, result: compute(e.data) } satisfies WorkerReply);
  } catch (err) {
    self.postMessage({ ok: false, error: err instanceof Error ? err.message : String(err) } satisfies WorkerReply);
  }
};
