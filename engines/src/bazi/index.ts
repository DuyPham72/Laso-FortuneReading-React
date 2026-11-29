// Bát Tự / Tứ Trụ (Tử Bình). Year and month pillars change at the solar terms (absolute instant,
// computed with astronomy-engine); day and hour pillars follow the birthplace clock chosen in
// BirthMoment (civil or true solar time, giờ Tý rule already applied).
import * as A from 'astronomy-engine';
import { z } from 'zod';
import type { BirthMoment } from '../time/index.js';
import {
  STEMS, STEMS_HAN, BRANCHES, BRANCHES_HAN, ELEMENTS, HIDDEN_STEMS, NAYIN, NAYIN_HAN, NAYIN_ELEMENT, TEN_GODS,
  stemElement, isYang, cycleIndex, pillarFromIndex, nayinOf, tenGod,
} from './ganzhi.js';
import { LIFE_STAGES, lifeStage, voidBranches, relations } from './relations.js';

export const BaziOptions = z.object({
  /** Weights for hidden stems by position (main, middle, residual) when counting elements. */
  hiddenWeights: z.tuple([z.number().min(0), z.number().min(0), z.number().min(0)]).default([1, 0.5, 0.3]),
  /** Season factor for the month branch in the strength score. */
  monthFactor: z.number().min(1).max(5).default(2),
  /** Year for lưu niên. */
  forYear: z.number().int().min(1800).max(2300).optional(),
});
export type BaziOptions = z.input<typeof BaziOptions>;

const Pillar = z.object({
  stem: z.number().int(), branch: z.number().int(), name: z.string(), han: z.string(),
  nayin: z.string(), nayinHan: z.string(), nayinElement: z.string(),
  /** Thập thần of the stem relative to the day master (null for the day pillar itself). */
  tenGod: z.string().nullable(),
  hidden: z.array(z.object({ stem: z.string(), han: z.string(), tenGod: z.string() })),
  /** Thập nhị trường sinh: the day master's life stage on this pillar's branch. */
  lifeStage: z.string(),
  /** The branch is one of the day pillar's two void branches (không vong). */
  void: z.boolean(),
});
export type Pillar = z.infer<typeof Pillar>;

export const BaziResult = z.object({
  pillars: z.object({ year: Pillar, month: Pillar, day: Pillar, hour: Pillar.nullable() }),
  dayMaster: z.object({ stem: z.string(), element: z.string(), yang: z.boolean() }),
  /** Không vong of the day pillar (the two branches left over in its ten-day group). */
  voidBranches: z.array(z.string()),
  /** Hợp, xung, hình, hại, phá among the pillars' stems and branches. */
  relations: z.array(z.object({ kind: z.string(), tone: z.enum(['hợp', 'xung']), pillars: z.array(z.enum(['year', 'month', 'day', 'hour'])), text: z.string() })),
  elements: z.record(z.string(), z.number()),
  strength: z.object({ score: z.number(), verdict: z.enum(['vượng', 'nhược']), method: z.string() }),
  /** Gợi ý dụng thần: element groups that balance the day master; a suggestion, not a ruling. */
  usefulElements: z.object({ elements: z.array(z.string()), reason: z.string() }),
  luck: z.object({
    forward: z.boolean(),
    start: z.object({ years: z.number().int(), months: z.number().int(), days: z.number().int(), ageYears: z.number() }),
    /** 10-year periods; startYear is the solar year in which the period begins. */
    periods: z.array(z.object({ name: z.string(), han: z.string(), startAge: z.number(), startYear: z.number().int() })),
  }),
  annual: z.object({ year: z.number().int(), name: z.string(), han: z.string() }).optional(),
  method: z.array(z.string()),
});
export type BaziResult = z.infer<typeof BaziResult>;

const sunLon = (d: Date) => A.SunPosition(d).elon;

/** Year and month pillars from the absolute instant. */
export function yearMonthPillars(utc: Date) {
  let y = utc.getUTCFullYear();
  const lichun = A.SearchSunLongitude(315, new Date(Date.UTC(y, 0, 20)), 30)!.date;
  if (utc < lichun) y -= 1;
  const yearStem = (((y - 4) % 10) + 10) % 10, yearBranch = (((y - 4) % 12) + 12) % 12;
  const m = Math.floor((((sunLon(utc) - 315) % 360) + 360) % 360 / 30); // 0 = tháng Dần
  const monthStem = ((yearStem % 5) * 2 + 2 + m) % 10;
  return { year: { stem: yearStem, branch: yearBranch }, month: { stem: monthStem, branch: (m + 2) % 12 }, solarYear: y };
}

export const dayPillar = (jdn: number) => ({ stem: (jdn + 9) % 10, branch: (jdn + 1) % 12 });
export const hourPillar = (dayStem: number, branch: number) => ({ stem: ((dayStem % 5) * 2 + branch) % 10, branch });

/** Instant of the solar term (jie, sun longitude ≡ 15° mod 30°) after or before `utc`. */
function adjacentJie(utc: Date, next: boolean): Date {
  const lon = sunLon(utc);
  const k = Math.floor((lon - 15 + 360) % 360 / 30);
  const target = (15 + 30 * (next ? k + 1 : k)) % 360;
  const from = next ? utc : new Date(utc.getTime() - 32 * 864e5);
  return A.SearchSunLongitude(target, from, 33)!.date;
}

export function bazi(m: BirthMoment, rawOpts: BaziOptions = {}): BaziResult {
  const o = BaziOptions.parse(rawOpts);
  const utc = new Date(m.utc);
  const ym = yearMonthPillars(utc);
  const day = dayPillar(m.chart.jdn);
  const hour = m.chart.hourBranch === null ? null : hourPillar(day.stem, m.chart.hourBranch);
  const dm = day.stem;
  const voids = voidBranches(day.stem, day.branch);

  const pillar = (p: { stem: number; branch: number }, self = false): Pillar => {
    const n = nayinOf(p.stem, p.branch);
    return {
      stem: p.stem, branch: p.branch, name: `${STEMS[p.stem]} ${BRANCHES[p.branch]}`, han: `${STEMS_HAN[p.stem]}${BRANCHES_HAN[p.branch]}`,
      nayin: NAYIN[n]!, nayinHan: NAYIN_HAN[n]!, nayinElement: ELEMENTS[NAYIN_ELEMENT[n]!]!,
      tenGod: self ? null : TEN_GODS[tenGod(dm, p.stem)]!,
      hidden: HIDDEN_STEMS[p.branch]!.map((s) => ({ stem: STEMS[s]!, han: STEMS_HAN[s]!, tenGod: TEN_GODS[tenGod(dm, s)]! })),
      lifeStage: LIFE_STAGES[lifeStage(dm, p.branch)]!, void: !self && voids.includes(p.branch),
    };
  };
  const pillars = { year: pillar(ym.year), month: pillar(ym.month), day: pillar(day, true), hour: hour ? pillar(hour) : null };

  // Element count: visible stems (day master excluded) weight 1; branches through their hidden stems.
  const count = [0, 0, 0, 0, 0];
  let support = 0, total = 0;
  const dmEl = stemElement(dm);
  const supports = (el: number) => el === dmEl || (el + 1) % 5 === dmEl; // same element or generates the day master
  const tally = (el: number, w: number, factor = 1) => { count[el]! += w; total += w * factor; if (supports(el)) support += w * factor; };
  for (const [key, p] of Object.entries({ year: ym.year, month: ym.month, day, hour })) {
    if (!p) continue;
    if (key !== 'day') tally(stemElement(p.stem), 1);
    HIDDEN_STEMS[p.branch]!.forEach((s, i) => tally(stemElement(s), o.hiddenWeights[i]!, key === 'month' ? o.monthFactor : 1));
  }
  const score = Math.round((support / total) * 1000) / 1000;
  const strong = score >= 0.5;
  const useful = strong ? [1, 2, 3] : [4, 0]; // strong: output, wealth, officer; weak: resource, companion
  const usefulElements = {
    elements: useful.map((d) => ELEMENTS[(dmEl + d) % 5]!),
    reason: strong
      ? 'Nhật chủ vượng: gợi ý hành mà nhật chủ sinh ra, khắc, hoặc bị khắc để cân bằng.'
      : 'Nhật chủ nhược: gợi ý hành sinh cho nhật chủ và hành cùng loại để cân bằng.',
  };

  // Đại vận: forward for yang-year men and yin-year women; start from the gap to the adjacent jie,
  // 4320 minutes = 1 year, 360 = 1 month, 12 = 1 day (lunar-javascript "sect 2").
  const male = m.input.gender === 'male';
  const forward = isYang(ym.year.stem) === male;
  const jie = adjacentJie(utc, forward);
  let minutes = Math.floor(Math.abs(jie.getTime() - utc.getTime()) / 60e3);
  const years = Math.floor(minutes / 4320); minutes -= years * 4320;
  const months = Math.floor(minutes / 360); minutes -= months * 360;
  const days = Math.floor(minutes / 12);
  const ageYears = years + months / 12 + days / 365.2422;
  const startMs = utc.getTime() + ageYears * 365.2422 * 864e5;
  const startYear = new Date(startMs).getUTCFullYear();
  const mi = cycleIndex(ym.month.stem, ym.month.branch);
  const periods = Array.from({ length: 10 }, (_, k) => {
    const p = pillarFromIndex(mi + (forward ? k + 1 : -(k + 1)));
    return { name: `${STEMS[p.stem]} ${BRANCHES[p.branch]}`, han: `${STEMS_HAN[p.stem]}${BRANCHES_HAN[p.branch]}`, startAge: Math.round((ageYears + 10 * k) * 100) / 100, startYear: startYear + 10 * k };
  });

  const annual = o.forYear === undefined ? undefined : (() => {
    const s = (((o.forYear - 4) % 10) + 10) % 10, b = (((o.forYear - 4) % 12) + 12) % 12;
    return { year: o.forYear, name: `${STEMS[s]} ${BRANCHES[b]}`, han: `${STEMS_HAN[s]}${BRANCHES_HAN[b]}` };
  })();

  const method = [
    'Trụ năm, trụ tháng: đổi theo tiết khí (Lập Xuân, các tiết đầu tháng) tại thời điểm tuyệt đối, tính bằng astronomy-engine.',
    `Trụ ngày, trụ giờ: theo ${m.chart.clock === 'trueSolar' ? 'giờ mặt trời thật' : 'giờ địa phương'} tại nơi sinh${m.input.options.lateZiNextDay ? '; giờ Tý 23:00–23:59 tính sang ngày hôm sau' : ''}.`,
    `Đếm ngũ hành: can lộ (trừ nhật chủ) = 1; tàng can theo vị trí = ${o.hiddenWeights.join(' / ')}.`,
    `Vượng/nhược: tỷ lệ (cùng hành + hành sinh nhật chủ) trên tổng, chi tháng nhân ${o.monthFactor}; ≥ 0,5 là vượng. Các trường phái chấm điểm khác nhau.`,
    'Khởi vận: số phút đến tiết kế tiếp (thuận) hoặc từ tiết trước (nghịch); 3 ngày = 1 năm.',
  ];
  if (!hour) method.push('Không rõ giờ sinh: chỉ có 3 trụ.');

  return BaziResult.parse({
    pillars,
    dayMaster: { stem: STEMS[dm], element: ELEMENTS[dmEl], yang: isYang(dm) },
    voidBranches: voids.map((b) => BRANCHES[b]),
    relations: relations({ year: ym.year, month: ym.month, day, ...(hour ? { hour } : {}) }),
    elements: Object.fromEntries(ELEMENTS.map((e, i) => [e, Math.round(count[i]! * 100) / 100])),
    strength: { score, verdict: strong ? 'vượng' : 'nhược', method: method[3] },
    usefulElements,
    luck: { forward, start: { years, months, days, ageYears: Math.round(ageYears * 1000) / 1000 }, periods },
    ...(annual ? { annual } : {}),
    method,
  });
}

