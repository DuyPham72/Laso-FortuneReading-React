// Rule layer: engine results → reading requests (deterministic). Also enumerates every key a rule can
// emit, which the coverage test uses.
import { ZONE_EN } from './matrix-en.js';
import { starEn } from './glossary.js';
import type { NumerologyResult } from '@laso/engines/numerology';
import type { MatrixResult } from '@laso/engines/matrix';
import type { BaziResult } from '@laso/engines/bazi';
import type { WesternResult } from '@laso/engines/western';
import type { TuviResult } from '@laso/engines/tuvi';
import type { SystemId, Theme } from './schema.js';

export interface Request { system: SystemId; key: string; themes: Theme[]; context: string; contextEn?: string; vars: Record<string, string | number> }

const NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
const ARROWS = ['1-2-3', '4-5-6', '7-8-9', '1-4-7', '2-5-8', '3-6-9', '1-5-9', '3-5-7'];
export const STEM_SLUG = ['giap', 'at', 'binh', 'dinh', 'mau', 'ky', 'canh', 'tan', 'nham', 'quy'];
const STEM_VI = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const ELEMENT_SLUG: Record<string, string> = { Mộc: 'moc', Hỏa: 'hoa', Thổ: 'tho', Kim: 'kim', Thủy: 'thuy' };
const TEN_GOD_SLUG: Record<string, string> = {
  'Tỷ Kiên': 'ty_kien', 'Kiếp Tài': 'kiep_tai', 'Thực Thần': 'thuc_than', 'Thương Quan': 'thuong_quan', 'Thiên Tài': 'thien_tai',
  'Chính Tài': 'chinh_tai', 'Thất Sát': 'that_sat', 'Chính Quan': 'chinh_quan', 'Thiên Ấn': 'thien_an', 'Chính Ấn': 'chinh_an',
};
export const SIGN_SLUG = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
const WESTERN_PLANETS: Record<string, Theme> = { Sun: 'core', Moon: 'emotion', Mercury: 'mind', Venus: 'relationships', Mars: 'career' };
const ELEMENT_VI: Record<string, string> = { fire: 'Lửa', earth: 'Đất', air: 'Khí', water: 'Nước' };
const MAJOR_STARS = ['TuVi', 'LiemTrinh', 'ThienDong', 'VuKhuc', 'ThaiDuong', 'ThienCo', 'ThienPhu', 'ThaiAm', 'ThamLang', 'CuMon', 'ThienTuong', 'ThienLuong', 'ThatSat', 'PhaQuan'];
const snake = (k: string) => k.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase();
export const PALACE_SLUG: Record<string, string> = {
  'Mệnh': 'menh', 'Phụ mẫu': 'phu_mau', 'Phúc đức': 'phuc_duc', 'Điền trạch': 'dien_trach', 'Quan lộc': 'quan_loc', 'Nô bộc': 'no_boc',
  'Thiên di': 'thien_di', 'Tật ách': 'tat_ach', 'Tài bạch': 'tai_bach', 'Tử tức': 'tu_tuc', 'Phu thê': 'phu_the', 'Huynh đệ': 'huynh_de',
};
/** Palaces read in the overview, and the theme each one speaks to. Tật ách is left out on purpose (no health readings). */
// Every palace except Tật ách (traditionally the body; not a basis for health).
const TUVI_PALACES: Record<string, Theme> = {
  menh: 'core', quan_loc: 'career', tai_bach: 'money', phu_the: 'relationships', phu_mau: 'family', phuc_duc: 'growth',
  huynh_de: 'family', dien_trach: 'family', no_boc: 'relationships', thien_di: 'relationships', tu_tuc: 'family',
};
/** Plain area names used in the ngũ hành readings (same words as the glossary). */
const TUVI_AREA: Record<string, string> = {
  menh: 'bản thân', quan_loc: 'công việc, sự nghiệp', tai_bach: 'tiền bạc', phu_the: 'tình cảm, hôn nhân', phu_mau: 'cha mẹ, người bề trên', phuc_duc: 'đời sống tinh thần, dòng họ',
  huynh_de: 'anh chị em, bạn thân', dien_trach: 'nhà cửa, nơi ở', no_boc: 'bạn bè, đồng nghiệp', thien_di: 'giao tiếp, môi trường bên ngoài', tu_tuc: 'con cái, sự sáng tạo',
};
const BRIGHT_SLUG: Record<string, string> = { M: 'mieu', V: 'vuong', 'Đ': 'dac', B: 'binh', H: 'ham' };
const BRIGHT_VI: Record<string, string> = { M: 'miếu', V: 'vượng', 'Đ': 'đắc', B: 'bình', H: 'hãm' };
// English names for the English context line under each reading (the Vietnamese one stays: the app matches on it).
const BRIGHT_EN: Record<string, string> = { M: 'exalted', V: 'strong', 'Đ': 'favoured', B: 'neutral', H: 'weak' };
const SIGN_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const BODY_EN: Record<string, string> = { Sun: 'Sun', Moon: 'Moon', Mercury: 'Mercury', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus', Neptune: 'Neptune', Pluto: 'Pluto', TrueNode: 'North Node', MeanNode: 'North Node', MeanLilith: 'Lilith' };
const EL_EN: Record<string, string> = { Mộc: 'Wood', Hỏa: 'Fire', Thổ: 'Earth', Kim: 'Metal', Thủy: 'Water' };
const PALACE_EN: Record<string, string> = { Mệnh: 'Self', 'Phụ mẫu': 'Parents', 'Phúc đức': 'Fortune', 'Điền trạch': 'Property', 'Quan lộc': 'Career', 'Nô bộc': 'Friends', 'Thiên di': 'Travel', 'Tật ách': 'Health', 'Tài bạch': 'Wealth', 'Tử tức': 'Children', 'Phu thê': 'Spouse', 'Huynh đệ': 'Siblings' };
const GOD_EN: Record<string, string> = { 'Tỷ Kiên': 'Friend', 'Kiếp Tài': 'Rob Wealth', 'Thực Thần': 'Eating God', 'Thương Quan': 'Hurting Officer', 'Thiên Tài': 'Indirect Wealth', 'Chính Tài': 'Direct Wealth', 'Thất Sát': 'Seven Killings', 'Chính Quan': 'Direct Officer', 'Thiên Ấn': 'Indirect Resource', 'Chính Ấn': 'Direct Resource' };
const STEM_EN = ['Yang Wood', 'Yin Wood', 'Yang Fire', 'Yin Fire', 'Yang Earth', 'Yin Earth', 'Yang Metal', 'Yin Metal', 'Yang Water', 'Yin Water'];
const BRANCH_EN: Record<string, string> = { Tý: 'Rat', Sửu: 'Ox', Dần: 'Tiger', Mão: 'Cat', Thìn: 'Dragon', Tỵ: 'Snake', Ngọ: 'Horse', Mùi: 'Goat', Thân: 'Monkey', Dậu: 'Rooster', Tuất: 'Dog', Hợi: 'Pig' };
const gzEn = (vi: string) => { const [s, b] = vi.split(' '); const i = STEM_VI.indexOf(s!); return `${i >= 0 ? STEM_EN[i] : s} ${BRANCH_EN[b!] ?? b ?? ''}`.trim(); };
export const NUM_EN: Record<string, string> = {
  'Đam mê ẩn': 'Hidden passion', 'Đỉnh cao': 'Pinnacle', 'Mũi tên': 'Arrow', 'Số cân bằng': 'Balance number', 'Số thiếu': 'Missing number', 'Thử thách': 'Challenge', 'Số Đường đời': 'Life path', 'Số Sứ mệnh': 'Expression', 'Số Nhân cách': 'Personality', 'Số Linh hồn': 'Soul urge', 'Số Thái độ': 'Attitude', 'Số Ngày sinh': 'Birthday', 'Số Trưởng thành': 'Maturity', 'Năm cá nhân': 'Personal year' };

// --- requests --------------------------------------------------------------------------------
export function numerologyRequests(r: NumerologyResult): Request[] {
  // A number keeps its core meaning in every position: key = numerology.number.<n>.<position>, so the
  // chain falls back to the general text for <n> and the position is shown as context.
  const n = (key: string, label: string, theme: Theme, num: { value: number; display: string }): Request => {
    const v = num.value;
    return { system: 'numerology', key: key === 'personal_year' ? `numerology.personal_year.${v}` : `numerology.number.${v}.${key}`, themes: [theme], context: `${label} ${num.display}`, contextEn: `${NUM_EN[label] ?? label} ${num.display}`, vars: { value: v, label } };
  };
  const out = [
    n('life_path', 'Số Đường đời', 'core', r.lifePath),
    n('expression', 'Số Sứ mệnh', 'career', r.expression),
    n('personality', 'Số Nhân cách', 'relationships', r.personality),
    n('soul_urge', 'Số Linh hồn', 'emotion', r.soulUrge),
    n('attitude', 'Số Thái độ', 'relationships', r.attitude),
    n('birthday', 'Số Ngày sinh', 'core', r.birthday),
    n('maturity', 'Số Trưởng thành', 'growth', r.maturity),
    n('personal_year', 'Năm cá nhân', 'now', r.personalYear),
  ];
  const NAME: Record<string, string> = { lifePath: 'Đường đời', expression: 'Sứ mệnh', personality: 'Nhân cách', soulUrge: 'Linh hồn', birthday: 'Ngày sinh' };
  for (const k of r.karmicDebts) {
    const label = `Số nợ nghiệp ${r[k.number].display}`;
    out.push({ system: 'numerology', key: `numerology.karmic_debt.${k.debt}`, themes: ['growth'], context: `${label} (số ${NAME[k.number]})`, contextEn: `Karmic debt ${r[k.number].display} (${NUM_EN[`Số ${NAME[k.number]}`] ?? k.number})`, vars: { value: r[k.number].display, label } });
  }
  for (const a of r.arrows) {
    const [kind, digits] = a.split(':') as [string, string];
    out.push({ system: 'numerology', key: `numerology.arrow.${kind}.${digits}`, themes: ['mind'], context: `Mũi tên ${kind === 'full' ? '' : 'trống '}${digits}`, contextEn: `${kind === 'full' ? 'Arrow' : 'Empty arrow'} ${digits}`, vars: { value: digits, label: 'Mũi tên' } });
  }
  // Full arrows the name completes: present on the combined chart but not on the birth chart alone.
  for (const a of r.combinedArrows.filter((x) => x.startsWith('full:') && !r.arrows.includes(x))) {
    const digits = a.slice(5);
    out.push({ system: 'numerology', key: `numerology.arrow.full.${digits}`, themes: ['mind'], context: `Mũi tên ${digits} (biểu đồ tổng hợp, tên bù đủ)`, contextEn: `Arrow ${digits} (combined chart, completed by the name)`, vars: { value: digits, label: 'Mũi tên' } });
  }
  // The pinnacle and challenge of the current period.
  const now = (x: { from: number; to: number | null }) => r.age >= x.from && (x.to === null || r.age <= x.to);
  const span = (x: { from: number; to: number | null }) => (x.to === null ? `từ ${x.from} tuổi` : `${x.from}–${x.to} tuổi`);
  const pi = Math.max(0, r.pinnacles.findIndex(now)), ci = Math.max(0, r.challenges.findIndex(now));
  const pn = r.pinnacles[pi]!, ch = r.challenges[ci]!;
  out.push({ system: 'numerology', key: `numerology.pinnacle.${pn.value}`, themes: ['now'], context: `Đỉnh cao ${pi + 1} (${span(pn)}): số ${pn.display}`, contextEn: `Pinnacle ${pi + 1} (${span(pn).replace('tuổi', 'age').replace('từ', 'from')}): ${pn.display}`, vars: { value: pn.display, label: 'Đỉnh cao' } });
  out.push({ system: 'numerology', key: `numerology.challenge.${ch.value}`, themes: ['growth'], context: `Thử thách ${ci + 1} (${span(ch)}): số ${ch.value}`, contextEn: `Challenge ${ci + 1} (${span(ch).replace('tuổi', 'age').replace('từ', 'from')}): ${ch.value}`, vars: { value: ch.value, label: 'Thử thách' } });
  for (const d of r.karmicLessons) out.push({ system: 'numerology', key: `numerology.lesson.${d}`, themes: ['growth'], context: `Tên thiếu số ${d}`, contextEn: `${d} is missing from the name`, vars: { value: d, label: 'Số thiếu' } });
  for (const d of r.hiddenPassion.slice(0, 2)) out.push({ system: 'numerology', key: `numerology.passion.${d}`, themes: ['core'], context: `Số đam mê ẩn ${d}`, contextEn: `Hidden passion ${d}`, vars: { value: d, label: 'Đam mê ẩn' } });
  out.push({ system: 'numerology', key: `numerology.balance.${r.balance.value}`, themes: ['emotion'], context: `Số cân bằng ${r.balance.value}`, contextEn: `Balance number ${r.balance.value}`, vars: { value: r.balance.value, label: 'Số cân bằng' } });
  return out;
}

const MATRIX_POS: [keyof MatrixResult | 'personal', string, string, Theme][] = [
  ['E', 'center', 'Năng lượng trung tâm', 'core'],
  ['A', 'self', 'Cách bạn nhìn chính mình', 'core'],
  ['B', 'others', 'Cách người khác nhìn bạn', 'relationships'],
  ['D', 'lesson', 'Bài học chính', 'growth'],
  ['personal', 'purpose', 'Mục đích cá nhân', 'career'],
];
const MATRIX_POS_EN: Record<string, string> = { center: 'Centre energy', self: 'How you see yourself', others: 'How others see you', lesson: 'Main lesson', purpose: 'Personal purpose' };
export function matrixRequests(r: MatrixResult): Request[] {
  return MATRIX_POS.map(([k, pos, label, theme]) => {
    const v = k === 'personal' ? r.purposes.personal.value : (r[k] as { value: number }).value;
    return { system: 'matrix', key: `matrix.energy.${v}.${pos}`, themes: [theme], context: `${label}: năng lượng ${v}`, contextEn: `${MATRIX_POS_EN[pos]}: energy ${v}`, vars: { value: v, label } };
  });
}

/** What one of the three charts (ngày sinh, tên, tổng hợp) shows: its arrows, then how often each number appears
 *  (1, 2, 3, or 4+ times), read in the Thần số học tab under the chart chosen there. */
export const NUM_GRIDS = { birth: 'biểu đồ ngày sinh', name: 'biểu đồ tên', combined: 'biểu đồ tổng hợp' } as const;
const NUM_GRIDS_EN = { birth: 'birth chart', name: 'name chart', combined: 'combined chart' } as const;
export function numerologyGridRequests(r: NumerologyResult, which: keyof typeof NUM_GRIDS): Request[] {
  const chart = which === 'birth' ? r.chart : which === 'name' ? r.nameChart : r.combinedChart;
  const arrows = which === 'birth' ? r.arrows : which === 'name' ? r.nameArrows : r.combinedArrows;
  const out: Request[] = arrows.map((a) => {
    const [kind, digits] = a.split(':') as [string, string];
    return { system: 'numerology', key: `numerology.arrow.${kind}.${digits}`, themes: ['mind'], context: `trên ${NUM_GRIDS[which]}`, contextEn: `on the ${NUM_GRIDS_EN[which]}`, vars: { value: digits, label: 'Mũi tên' } };
  });
  for (let d = 1; d <= 9; d++) {
    const c = chart[d] ?? 0;
    if (c) out.push({ system: 'numerology', key: `numerology.grid.${d}.${Math.min(c, 4)}`, themes: ['core'], context: `${c > 4 ? `${d}×${c}` : String(d).repeat(c)} trên ${NUM_GRIDS[which]}`, contextEn: `${c > 4 ? `${d}×${c}` : String(d).repeat(c)} on the ${NUM_GRIDS_EN[which]}`, vars: {} });
  }
  return out;
}

export function baziRequests(r: BaziResult): Request[] {
  const s = r.pillars.day.stem;
  const out: Request[] = [
    { system: 'bazi', key: `bazi.day_master.${STEM_SLUG[s]}`, themes: ['core'], context: `Nhật chủ ${STEM_VI[s]} (${r.dayMaster.element})`, contextEn: `Day master ${STEM_EN[s]}`, vars: { value: STEM_VI[s]! } },
    { system: 'bazi', key: `bazi.strength.${r.strength.verdict === 'vượng' ? 'vuong' : 'nhuoc'}`, themes: ['growth'], context: `Nhật chủ ${r.strength.verdict}`, contextEn: `Day master ${r.strength.verdict === 'vượng' ? 'strong' : 'weak'}`, vars: { value: r.strength.verdict, elements: r.usefulElements.elements.join(', ') } },
  ];
  for (const [el, count] of Object.entries(r.elements))
    if (count === 0) out.push({ system: 'bazi', key: `bazi.element.lacking.${ELEMENT_SLUG[el]}`, themes: ['growth'], context: `Thiếu hành ${el}`, contextEn: `No ${EL_EN[el] ?? el}`, vars: { value: el } });
  if (r.annual) {
    const stem = (((r.annual.year - 4) % 10) + 10) % 10;
    const god = tenGodName(s, stem);
    out.push({ system: 'bazi', key: `bazi.annual.ten_god.${TEN_GOD_SLUG[god]}`, themes: ['now'], context: `Năm ${r.annual.name}: ${god}`, contextEn: `${r.annual.year} (${gzEn(r.annual.name)}): ${GOD_EN[god] ?? god}`, vars: { value: god, year: r.annual.year } });
    // the luck pillar running in the year viewed
    const run = [...r.luck.periods].reverse().find((p) => p.startYear <= r.annual!.year);
    const ls = run ? STEM_VI.indexOf(run.name.split(' ')[0]!) : -1;
    if (run && ls >= 0) {
      const lg = tenGodName(s, ls);
      out.push({ system: 'bazi', key: `bazi.luck.ten_god.${TEN_GOD_SLUG[lg]}`, themes: ['now'], context: `Đại vận ${run.name} (từ ${Math.floor(run.startAge)} tuổi): ${lg}`, contextEn: `10-year period ${gzEn(run.name)} (from age ${Math.floor(run.startAge)}): ${GOD_EN[lg] ?? lg}`, vars: { value: lg } });
    }
  }
  return out;
}

/** The ten god of the year, month and hour pillars' stems, read with the pillar chosen in the Bát Tự tab. */
export function baziPillarRequests(r: BaziResult): Record<string, Request[]> {
  const out: Record<string, Request[]> = {};
  for (const k of ['year', 'month', 'hour'] as const) {
    const p = r.pillars[k], slug = p?.tenGod ? TEN_GOD_SLUG[p.tenGod] : undefined;
    out[k] = p && slug ? [{ system: 'bazi', key: `bazi.pillar.${k}.${slug}`, themes: ['core'], context: `Trụ ${{ year: 'năm', month: 'tháng', hour: 'giờ' }[k]} ${p.name}: ${p.tenGod}`, contextEn: `${{ year: 'Year', month: 'Month', hour: 'Hour' }[k]} pillar ${gzEn(p.name)}: ${GOD_EN[p.tenGod!] ?? p.tenGod}`, vars: {} }] : [];
  }
  return out;
}

/** The energy of the age-cycle period the person is in during the year viewed. */
export function matrixYearRequests(r: MatrixResult, year: number, birthYear: number): Request[] {
  const age = year - birthYear;
  const cur = [...r.ageCycle].sort((a, b) => a.age - b.age).filter((a) => a.age <= age + 0.5).pop();
  if (!cur || age < 0) return [];
  return [{ system: 'matrix', key: `matrix.energy.${cur.value}.year`, themes: ['now'], context: `Năm ${year} (khoảng ${age} tuổi): năng lượng ${cur.value}`, contextEn: `${year} (about age ${age}): energy ${cur.value}`, vars: { value: cur.value } }];
}
const GODS = Object.keys(TEN_GOD_SLUG);
function tenGodName(dm: number, other: number) {
  const el = (x: number) => Math.floor(x / 2);
  const rel = (el(other) - el(dm) + 5) % 5;
  return GODS[rel * 2 + (dm % 2 === other % 2 ? 0 : 1)]!;
}

export function westernRequests(r: WesternResult): Request[] {
  const out: Request[] = [];
  for (const p of r.positions) {
    const theme = WESTERN_PLANETS[p.body];
    if (theme) out.push({ system: 'western', key: `western.planet.${p.body.toLowerCase()}.${SIGN_SLUG[p.sign]}`, themes: [theme], context: `${p.name} ở ${p.signName}`, contextEn: `${BODY_EN[p.body]} in ${SIGN_EN[p.sign]}`, vars: { value: p.signName, planet: p.name } });
  }
  if (r.angles) {
    const s = Math.floor(r.angles.asc / 30), name = SIGN_NAMES[s]!;
    out.push({ system: 'western', key: `western.asc.${SIGN_SLUG[s]}`, themes: ['relationships'], context: `Cung Mọc ở ${name}`, contextEn: `Ascendant in ${SIGN_EN[s]}`, vars: { value: name } });
  }
  const els = Object.entries(r.distribution.element).sort((a, b) => b[1] - a[1]);
  if (els[0] && els[1] && els[0][1] > els[1][1]) out.push({ system: 'western', key: `western.element.dominant.${els[0][0]}`, themes: ['core'], context: `Nguyên tố ${ELEMENT_VI[els[0][0]]} nổi trội`, contextEn: `${els[0][0][0]!.toUpperCase()}${els[0][0].slice(1)} dominant`, vars: { value: ELEMENT_VI[els[0][0]]! } });
  return out;
}
/** The deeper layers of the Western chart, read in the Bản đồ sao tab only (kept out of the cross-system synthesis so
 *  one system does not outweigh the others): Jupiter and Saturn, the generational planets, the North Node, Lilith and
 *  the Midheaven by sign, the five personal planets by house, and the major aspects between them. */
const PERSONAL = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars'];
const MAJOR_ASPECTS: Record<string, string> = { conjunction: 'hợp', opposition: 'đối', trine: 'tam hợp', square: 'vuông', sextile: 'lục hợp' };
/** Aspects that can occur between the personal planets (Mercury stays within 28° of the Sun, Venus within 48°). */
const ASPECT_PAIRS: [string, string, string[]][] = [];
for (let i = 0; i < PERSONAL.length; i++) for (let j = i + 1; j < PERSONAL.length; j++) {
  const [a, b] = [PERSONAL[i]!, PERSONAL[j]!];
  const t = a === 'Sun' && (b === 'Mercury' || b === 'Venus') ? ['conjunction'] : a === 'Mercury' && b === 'Venus' ? ['conjunction', 'sextile'] : Object.keys(MAJOR_ASPECTS);
  ASPECT_PAIRS.push([a, b, t]);
}
const OUTER_BODIES = ['Uranus', 'Neptune', 'Pluto'];
const baseName = (n: string) => n.replace(/ \(.*\)$/, '');
export function westernMoreRequests(r: WesternResult): Request[] {
  const out: Request[] = [];
  const add = (key: string, theme: Theme, context: string, contextEn: string) => out.push({ system: 'western', key, themes: [theme], context, contextEn, vars: {} });
  const en = (b: string) => BODY_EN[b] ?? b;
  for (const p of r.positions) {
    const sign = SIGN_SLUG[p.sign]!, name = baseName(p.name);
    if (p.body === 'Jupiter' || p.body === 'Saturn') add(`western.planet.${p.body.toLowerCase()}.${sign}`, 'growth', `${name} ở ${p.signName}`, `${en(p.body)} in ${SIGN_EN[p.sign]}`);
    else if (OUTER_BODIES.includes(p.body)) add(`western.outer.${p.body.toLowerCase()}.${sign}`, 'growth', `${name} ở ${p.signName}`, `${en(p.body)} in ${SIGN_EN[p.sign]}`);
    else if (p.body === 'TrueNode') add(`western.node.${sign}`, 'growth', `${name} ở ${p.signName}`, `North Node in ${SIGN_EN[p.sign]}`);
    else if (p.body === 'MeanLilith') add(`western.lilith.${sign}`, 'growth', `${name} ở ${p.signName}`, `Lilith in ${SIGN_EN[p.sign]}`);
  }
  if (r.angles) { const s = Math.floor(r.angles.mc / 30); add(`western.mc.${SIGN_SLUG[s]}`, 'career', `Thiên đỉnh (MC) ở ${SIGN_NAMES[s]}`, `Midheaven in ${SIGN_EN[s]}`); }
  for (const p of r.positions) if (PERSONAL.includes(p.body) && p.house) add(`western.house.${p.body.toLowerCase()}.${p.house}`, WESTERN_PLANETS[p.body]!, `${p.name} ở nhà ${p.house}`, `${en(p.body)} in house ${p.house}`);
  const pos = (b: string) => r.positions.find((p) => p.body === b);
  for (const [a, b, types] of ASPECT_PAIRS) {
    const asp = r.aspects.find((x) => ((x.a === a && x.b === b) || (x.a === b && x.b === a)) && types.includes(x.type));
    if (asp) add(`western.aspect.${a.toLowerCase()}.${b.toLowerCase()}.${asp.type}`, WESTERN_PLANETS[a]!, `${pos(a)?.name} ${MAJOR_ASPECTS[asp.type]} ${pos(b)?.name}`, `${en(a)} ${asp.type} ${en(b)}`);
  }
  return out;
}
const SIGN_NAMES = ['Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'];

export function tuviRequests(r: TuviResult): Request[] {
  const out: Request[] = [];
  for (const p of r.palaces) {
    const slug = PALACE_SLUG[p.name]!, theme = TUVI_PALACES[slug];
    if (!theme) continue;
    if (!p.majorStars.length) {
      out.push({ system: 'tuvi', key: `tuvi.palace.${slug}.empty`, themes: [theme], context: `Cung ${p.name} (${p.branchName}) vô chính diệu`, contextEn: `${PALACE_EN[p.name] ?? p.name} palace (${BRANCH_EN[p.branchName] ?? p.branchName}): no main star`, vars: { palace: p.name } });
      continue;
    }
    for (const s of p.majorStars)
      out.push({
        system: 'tuvi', key: `tuvi.star.${snake(s.key)}.${slug}${s.brightness ? `.${BRIGHT_SLUG[s.brightness]}` : ''}`, themes: [theme],
        context: `${s.name} ${s.brightness ? `(${BRIGHT_VI[s.brightness]}) ` : ''}tại cung ${p.name}`, contextEn: `${starEn(s.name)} ${s.brightness ? `(${BRIGHT_EN[s.brightness]}) ` : ''}in the ${PALACE_EN[p.name] ?? p.name} palace`, vars: { star: s.name, palace: p.name },
      });
  }
  // Ngũ hành: Bản mệnh element vs each read palace's element; âm dương of year vs Mệnh palace.
  for (const p of r.palaces) {
    const slug = PALACE_SLUG[p.name]!, theme = TUVI_PALACES[slug];
    if (!theme) continue;
    out.push({
      system: 'tuvi', key: `tuvi.element.relation.${p.menhRelation}.${slug}`, themes: [theme], context: `Cung ${p.name}: hành ${p.element} · Bản mệnh hành ${r.banMenh.element}`, contextEn: `${PALACE_EN[p.name] ?? p.name} palace: ${EL_EN[p.element] ?? p.element} · birth element ${EL_EN[r.banMenh.element] ?? r.banMenh.element}`,
      vars: { palace: p.name, palaceElement: p.element, menhElement: r.banMenh.element, area: TUVI_AREA[slug]! },
    });
  }
  out.push({ system: 'tuvi', key: `tuvi.amduong.${r.amDuongMenh === 'thuận lý' ? 'thuan' : 'nghich'}`, themes: ['core'], context: `Năm ${r.yearYang ? 'dương' : 'âm'}, cung Mệnh ${r.palaces[r.menhPalace]!.yang ? 'dương' : 'âm'}`, contextEn: `${r.yearYang ? 'Yang' : 'Yin'} year, ${r.palaces[r.menhPalace]!.yang ? 'yang' : 'yin'} Self palace`, vars: {} });
  if (r.annual) {
    const p = r.palaces[r.annual.tieuHanPalace]!;
    out.push({ system: 'tuvi', key: `tuvi.annual.tieu_han.${PALACE_SLUG[p.name]}`, themes: ['now'], context: `Năm ${r.annual.year}: tiểu hạn tại cung ${p.name}`, contextEn: `${r.annual.year}: the year falls in the ${PALACE_EN[p.name] ?? p.name} palace`, vars: { palace: p.name, year: r.annual.year } });
    const d = r.palaces[r.annual.daiHanPalace];
    if (d) out.push({ system: 'tuvi', key: `tuvi.decade.dai_han.${PALACE_SLUG[d.name]}`, themes: ['now'], context: `Đại hạn ${d.daiHan}–${d.daiHan + 9} tuổi tại cung ${d.name}`, contextEn: `10-year period, age ${d.daiHan}–${d.daiHan + 9}, in the ${PALACE_EN[d.name] ?? d.name} palace`, vars: { palace: d.name } });
  }
  return out;
}

// --- every key the rules can emit (for the coverage test) ------------------------------------
export function allPossibleKeys(): Record<SystemId, string[]> {
  const k: Record<SystemId, string[]> = { numerology: [], matrix: [], bazi: [], western: [], tuvi: [] };
  for (const f of ['life_path', 'soul_urge', 'expression', 'personality']) for (const v of NUMBERS) k.numerology.push(`numerology.number.${v}.${f}`);
  for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22]) k.numerology.push(`numerology.number.${v}.birthday`);
  // Thái độ is reduced to 1–9.
  for (let v = 1; v <= 9; v++) k.numerology.push(`numerology.number.${v}.attitude`);
  // Trưởng thành adds two single digits (at most 18), so it is 1–9 or 11.
  for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11]) k.numerology.push(`numerology.number.${v}.maturity`);
  for (const v of [13, 14, 16, 19]) k.numerology.push(`numerology.karmic_debt.${v}`);
  for (let v = 1; v <= 9; v++) k.numerology.push(`numerology.personal_year.${v}`);
  for (const kind of ['full', 'empty']) for (const a of ARROWS) k.numerology.push(`numerology.arrow.${kind}.${a}`);
  for (let d = 1; d <= 9; d++) for (let c = 1; c <= 4; c++) k.numerology.push(`numerology.grid.${d}.${c}`);
  for (const v of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11]) k.numerology.push(`numerology.pinnacle.${v}`);
  for (let v = 0; v <= 8; v++) k.numerology.push(`numerology.challenge.${v}`);
  for (let v = 1; v <= 9; v++) k.numerology.push(`numerology.lesson.${v}`, `numerology.passion.${v}`, `numerology.balance.${v}`);
  for (let v = 1; v <= 22; v++) for (const [, pos] of MATRIX_POS) k.matrix.push(`matrix.energy.${v}.${pos}`);
  for (const s of STEM_SLUG) k.bazi.push(`bazi.day_master.${s}`);
  k.bazi.push('bazi.strength.vuong', 'bazi.strength.nhuoc');
  for (const e of Object.values(ELEMENT_SLUG)) k.bazi.push(`bazi.element.lacking.${e}`);
  for (const g of Object.values(TEN_GOD_SLUG)) k.bazi.push(`bazi.annual.ten_god.${g}`);
  for (const p of Object.keys(WESTERN_PLANETS)) for (const s of SIGN_SLUG) k.western.push(`western.planet.${p.toLowerCase()}.${s}`);
  for (const s of SIGN_SLUG) k.western.push(`western.asc.${s}`);
  for (const e of Object.keys(ELEMENT_VI)) k.western.push(`western.element.dominant.${e}`);
  for (const g of Object.values(TEN_GOD_SLUG)) {
    k.bazi.push(`bazi.luck.ten_god.${g}`);
    for (const pos of ['year', 'month', 'hour']) k.bazi.push(`bazi.pillar.${pos}.${g}`);
  }
  for (const slug of Object.values(PALACE_SLUG)) k.tuvi.push(`tuvi.decade.dai_han.${slug}`);
  for (let v = 1; v <= 22; v++) k.matrix.push(`matrix.energy.${v}.year`);
  for (const s of SIGN_SLUG) {
    k.western.push(`western.planet.jupiter.${s}`, `western.planet.saturn.${s}`, `western.node.${s}`, `western.lilith.${s}`, `western.mc.${s}`);
    for (const b of OUTER_BODIES) k.western.push(`western.outer.${b.toLowerCase()}.${s}`);
  }
  for (const b of PERSONAL) for (let h = 1; h <= 12; h++) k.western.push(`western.house.${b.toLowerCase()}.${h}`);
  for (const [a, b, types] of ASPECT_PAIRS) for (const t of types) k.western.push(`western.aspect.${a.toLowerCase()}.${b.toLowerCase()}.${t}`);
  for (const slug of Object.keys(TUVI_PALACES)) {
    k.tuvi.push(`tuvi.palace.${slug}.empty`);
    for (const s of MAJOR_STARS) {
      k.tuvi.push(`tuvi.star.${snake(s)}.${slug}`);
      for (const b of Object.values(BRIGHT_SLUG)) k.tuvi.push(`tuvi.star.${snake(s)}.${slug}.${b}`);
    }
  }
  for (const slug of Object.values(PALACE_SLUG)) k.tuvi.push(`tuvi.annual.tieu_han.${slug}`);
  for (const slug of Object.keys(TUVI_PALACES)) for (const rel of ['hoa', 'menh_sinh_cung', 'cung_sinh_menh', 'menh_khac_cung', 'cung_khac_menh']) k.tuvi.push(`tuvi.element.relation.${rel}.${slug}`);
  k.tuvi.push('tuvi.amduong.thuan', 'tuvi.amduong.nghich');
  return k;
}

// --- Destiny Matrix zones and lines ------------------------------------------------------------------
/** A point of the chart, by id (shared with the chart so a zone lights its own points). */
export type MatrixPointId = 'A' | 'a2' | 'a1' | 'B' | 'b2' | 'b1' | 'E' | 'C' | 'c2' | 'c1' | 'D' | 'd2' | 'd1' | 'growth' | 'heart' | 'loveNow'
  | 'F' | 'F2' | 'F1' | 'G' | 'G2' | 'G1' | 'H' | 'H2' | 'H1' | 'I' | 'I2' | 'I1';
export const MATRIX_POINT_VALUE: Record<MatrixPointId, (r: MatrixResult) => number> = {
  A: (r) => r.A.value, a2: (r) => r.arms.a2.value, a1: (r) => r.arms.a1.value,
  B: (r) => r.B.value, b2: (r) => r.arms.b2.value, b1: (r) => r.arms.b1.value,
  E: (r) => r.E.value,
  C: (r) => r.C.value, c2: (r) => r.arms.c2.value, c1: (r) => r.arms.c1.value,
  D: (r) => r.D.value, d2: (r) => r.arms.d2.value, d1: (r) => r.arms.d1.value,
  growth: (r) => r.money.growth.value, heart: (r) => r.money.block.value, loveNow: (r) => r.love.present.value,
  F: (r) => r.F.value, F2: (r) => r.ancestors.F2.value, F1: (r) => r.ancestors.F1.value,
  G: (r) => r.G.value, G2: (r) => r.ancestors.G2.value, G1: (r) => r.ancestors.G1.value,
  H: (r) => r.H.value, H2: (r) => r.ancestors.H2.value, H1: (r) => r.ancestors.H1.value,
  I: (r) => r.I.value, I2: (r) => r.ancestors.I2.value, I1: (r) => r.ancestors.I1.value,
};
export interface MatrixZone { id: string; title: string; about: string; theme: Theme; points: [MatrixPointId, string, string?][] }
/** The seven zones and lines, each point with the colour name shown on the chart and what it speaks to. The optional
 *  third field picks the position-specific text where one exists (A self, B others, E center, D lesson). */
export const MATRIX_ZONES: MatrixZone[] = [
  { id: 'chan-dung', title: 'Vùng chân dung', about: 'Tiềm thức và những hành vi nhất định của bạn.', theme: 'core', points: [
    ['A', 'Số màu tím: tính khí, ngoại hình, góc nhìn mà xã hội nhìn nhận bạn', 'self'],
    ['a2', 'Số màu xanh đậm: mối quan hệ với gia đình, cha mẹ thời thơ ấu'],
    ['a1', 'Số màu xanh nhạt: việc nuôi dưỡng con cái, bài học con cái mang lại cho bạn']] },
  { id: 'tai-nang', title: 'Vùng tài năng', about: 'Trực giác, năng lượng và cảm hứng sống.', theme: 'mind', points: [
    ['B', 'Số màu tím: tài năng tâm linh, sự giác ngộ', 'others'],
    ['b2', 'Số màu xanh đậm: tài năng kết nối trí tuệ và trực giác; cách bạn suy nghĩ và nhìn thế giới'],
    ['b1', 'Số màu xanh nhạt: tài năng thể hiện bản thân, nguồn lực của chính bạn']] },
  { id: 'an-toan', title: 'Vùng an toàn', about: 'Bạn là ai? Năng lượng chính của bạn.', theme: 'core', points: [
    ['E', 'Số màu vàng: tiềm năng cá nhân, đặc điểm cá tính', 'center']] },
  { id: 'vat-chat', title: 'Vùng bài học vật chất', about: 'Xoay quanh tiền bạc và tài sản.', theme: 'money', points: [
    ['C', 'Số màu đỏ: bài học chính về vật chất, thái độ với tài sản bạn đang có'],
    ['c2', 'Số ở giữa: thói quen chi tiêu, đầu tư'],
    ['c1', 'Số màu cam: lối vào đường tài chính; cách kiếm tiền, bài học quản lý tiền bạc']] },
  { id: 'duoi-nghiep', title: 'Đuôi nghiệp', about: 'Những bài học linh hồn mang theo.', theme: 'growth', points: [
    ['D', 'Số màu đỏ: bài học, nhận thức của linh hồn từ trước', 'lesson'],
    ['d2', 'Số ở giữa: sự kiện chính mà bạn phải trải qua'],
    ['d1', 'Số màu cam: lối vào đường tình duyên; cách bạn thể hiện tình cảm, tìm người phù hợp, thử thách trong tình yêu']] },
  { id: 'tai-chinh', title: 'Đường tài chính', about: 'Dòng tiền của bạn vận hành ra sao.', theme: 'money', points: [
    ['c1', 'Số màu cam: phong cách và khả năng kiếm tiền, cách mở khoá dòng tiền, bài học tài chính'],
    ['growth', 'Số ở giữa (dưới dấu $): túi tiền, quan điểm và lối sống tài chính, nghề nghiệp chính'],
    ['heart', 'Số cuối (cũng là số đầu đường tình duyên): bản năng chi tiêu, cân bằng giữa tiền bạc và tình yêu']] },
  { id: 'tinh-duyen', title: 'Đường tình duyên', about: 'Gu người bạn đời, môi trường để nên duyên, và điều còn hạn chế.', theme: 'relationships', points: [
    ['heart', 'Số đầu (nối đường tài chính và đường tình duyên): cân bằng giữa tiền bạc và tình yêu'],
    ['loveNow', 'Số ở giữa (dưới trái tim): người bạn đời tương lai, phẩm chất của người hợp với bạn'],
    ['d1', 'Số màu cam: bước vào mối quan hệ, cách thoát khỏi những mối quan hệ lặp lại một kiểu']] },
  { id: 'dong-nam', title: 'Dòng nam', about: 'Hình ảnh người cha, người thân nam giới và kiểu đàn ông bạn hay gặp trong các mối quan hệ.', theme: 'family', points: [
    ['F', 'Phía trên dòng nam: người cha, người chồng, bạn bè nam giới bạn gặp; phẩm chất và tài năng thừa hưởng từ cha (số ở góc)'], ['F2', 'Phía trên dòng nam: người cha, người chồng, bạn bè nam giới bạn gặp; phẩm chất và tài năng thừa hưởng từ cha'], ['F1', 'Phía trên dòng nam: người cha, người chồng, bạn bè nam giới bạn gặp; phẩm chất và tài năng thừa hưởng từ cha'],
    ['H', 'Phía dưới dòng nam: nỗi đau, tổn thương hay vấn đề trong gia đình đến từ phía người cha, điều cần hoà giải (số ở góc)'], ['H2', 'Phía dưới dòng nam: nỗi đau, tổn thương hay vấn đề trong gia đình đến từ phía người cha, điều cần hoà giải'], ['H1', 'Phía dưới dòng nam: nỗi đau, tổn thương hay vấn đề trong gia đình đến từ phía người cha, điều cần hoà giải']] },
  { id: 'dong-nu', title: 'Dòng nữ', about: 'Hình ảnh người mẹ, người thân nữ giới và kiểu phụ nữ bạn hay gặp trong các mối quan hệ.', theme: 'family', points: [
    ['G', 'Phía trên dòng nữ: người mẹ, người vợ, bạn bè nữ giới bạn gặp; phẩm chất và tài năng thừa hưởng từ mẹ (số ở góc)'], ['G2', 'Phía trên dòng nữ: người mẹ, người vợ, bạn bè nữ giới bạn gặp; phẩm chất và tài năng thừa hưởng từ mẹ'], ['G1', 'Phía trên dòng nữ: người mẹ, người vợ, bạn bè nữ giới bạn gặp; phẩm chất và tài năng thừa hưởng từ mẹ'],
    ['I', 'Phía dưới dòng nữ: nỗi đau, tổn thương hay vấn đề trong gia đình đến từ phía người mẹ, điều cần hoà giải (số ở góc)'], ['I2', 'Phía dưới dòng nữ: nỗi đau, tổn thương hay vấn đề trong gia đình đến từ phía người mẹ, điều cần hoà giải'], ['I1', 'Phía dưới dòng nữ: nỗi đau, tổn thương hay vấn đề trong gia đình đến từ phía người mẹ, điều cần hoà giải']] },
];

/** "Vì sao linh hồn bạn chọn cuộc sống này?": the four soul lessons of the karmic tail, with the tails each is known
 *  for. Tails are written from D (the bottom point) inwards: D, D+(D+E), D+E. International lists write the same 26
 *  tails the other way round (18-6-6 for our 6-6-18); a tail is matched both ways. Shown in the expert view. */
export const KARMIC_LESSONS: { title: string; text: string; tails: [string, string][] }[] = [
  { title: 'Quốc gia', text: 'Linh hồn chọn đất nước để học nhanh các bài học của mình và để mọi nghiệp quả có chỗ bộc lộ. Nhiều người tin rằng những linh hồn “già” ưu tiên những nơi khó sống để học bài học cao hơn. Các đuôi nghiệp dưới đây thường gắn với tuổi thơ trong hoàn cảnh nhiều thử thách.',
    tails: [['13-7-21', 'sự huỷ diệt'], ['7-19-12', 'người chiến binh'], ['21-3-9', 'người giám thị (chính trị)']] },
  { title: 'Gia đình', text: 'Người thân là những bạn đồng hành, dạy bạn các bài học chính và giúp bạn nâng tầm ý thức. Các đuôi nghiệp dưới đây thường mang bài học hàn gắn với người trong dòng họ, những tổn thương từng xảy ra giữa bạn và họ.',
    tails: [['5-20-15', 'nổi loạn'], ['20-8-6', 'thất vọng gia tộc'], ['8-5-15', 'phản bội gia đình']] },
  { title: 'Đối tác (bạn bè, người xung quanh, bạn đời)', text: 'Đây là phần nghiệp phức tạp: đối tác phản chiếu điều mà linh hồn bạn chưa giải quyết. Bạn sẽ còn gặp những người giống nhau, những tình huống giống nhau, cho tới khi học được bài học của riêng mình. Các đuôi nghiệp dưới đây nói về nghiệp quả giữa những mối nhân duyên.',
    tails: [['6-6-18', 'ma thuật tình yêu'], ['8-5-15', 'sự phản bội gia đình'], ['15-6-18', 'pháp sư hắc ám'], ['6-15-9', 'đam mê, cổ tích']] },
  { title: 'Vẻ bề ngoài, hình tượng bản thân', text: 'Linh hồn chọn ngoại hình làm bài học cho lần tái sinh này. Một ngoại hình không nổi bật thúc đẩy người đó tìm cách thể hiện bản thân và hiểu rõ chính mình.',
    tails: [['17-5-6', 'kiêu ngạo'], ['11-17-6', 'mất tài năng'], ['9-9-18', 'kiến thức bí mật']] },
];
/** The lessons whose tail list contains this tail (given outer to inner: D, D+(D+E), D+E), read either way. */
export function karmicLessonsFor(tail: [number, number, number]) {
  const a = tail.join('-'), b = [...tail].reverse().join('-');
  return KARMIC_LESSONS.flatMap((l) => l.tails.filter(([t]) => t === a || t === b).map(([t, name]) => ({ lesson: l.title, tail: t, name })));
}
/** Requests for one zone: the energy of each point, its role as the context line. */
export function matrixZoneRequests(r: MatrixResult, z: MatrixZone): Request[] {
  return z.points.map(([id, role, pos], i) => {
    const v = MATRIX_POINT_VALUE[id](r);
    return { system: 'matrix', key: pos ? `matrix.energy.${v}.${pos}` : `matrix.energy.${v}`, themes: [z.theme], context: role, contextEn: ZONE_EN[z.id]?.roles[i] ?? role, vars: { value: v, label: z.title } };
  });
}

/** The 26 karmic tails: name, past life (cause), this life (signs) and the lesson. Keyed in international order
 *  (D+E first, e.g. '18-6-6'); `karmicTailOf` takes the chart tail (D first). */
export const KARMIC_TAILS: Record<string, { name: string; past: string; present: string; lesson: string }> = {
  '3-7-22': { name: 'Tù nhân, linh hồn mất tự do', past: 'Nô lệ, tù nhân bị giam cầm thể xác lẫn tinh thần, khao khát tự do.', present: 'Sợ luật lệ, sợ ràng buộc và cam kết (tình yêu, công việc), dễ tự cô lập.', lesson: 'Hiểu tự do thật sự đến từ bên trong; chấp nhận kỷ luật như một phần của tự do.' },
  '3-13-10': { name: 'Giá trị của sự sống', past: 'Rời bỏ cuộc sống khi nỗi đau quá lớn, mang theo hối tiếc.', present: 'Cảm xúc dao động mạnh, có lúc thấy đời nặng nề.', lesson: 'Chấp nhận cả niềm vui lẫn nỗi đau; trân trọng từng giây phút được sống.' },
  '3-22-19': { name: 'Đứa trẻ chưa chào đời', past: 'Linh hồn chưa kịp chào đời trọn vẹn, mang vết thương bị từ chối tồn tại.', present: 'Cảm giác không thuộc về, sợ bị bỏ rơi, nhạy cảm trong quan hệ gia đình, mẹ con; hay bù đắp bằng sáng tạo hoặc chăm sóc người khác.', lesson: 'Chấp nhận sự sống của bản thân; ôm lấy đứa trẻ bên trong bằng lòng biết ơn và từ bi.' },
  '6-5-17': { name: 'Kiêu ngạo', past: 'Được ưu ái nhiều (phước lành, danh tiếng, địa vị) mà không cần nỗ lực tương xứng nên sinh tâm lý ỷ lại, kiêu hãnh ngầm.', present: 'Vẻ ngoài bình thản nhưng bên trong kiêu hãnh; hay có người nâng đỡ rồi mọi thứ đột ngột sụp đổ để buộc tự lập.', lesson: 'Tự bước đi và nỗ lực bằng chính đôi tay; biến sự kiêu hãnh thành phẩm giá tự thân.' },
  '6-8-20': { name: 'Thất vọng gia tộc', past: 'Làm ô nhục gia tộc do sai lầm hoặc phản bội, mang mặc cảm có lỗi với tổ tiên.', present: 'Mang gánh nặng gia đình, hay bị đổ trách nhiệm, dễ rắc rối trong quan hệ cha mẹ, con cái.', lesson: 'Tha thứ cho tổ tiên và bản thân; buông bỏ gánh nặng để chữa lành dòng tộc.' },
  '6-14-8': { name: 'Kẻ độc tài', past: 'Kẻ độc tài, cầm quyền tàn nhẫn, áp chế bắt người khác phục tùng.', present: 'Có xu hướng kiểm soát, gia trưởng, độc đoán; hoặc ngược lại bị người khác áp chế.', lesson: 'Học sự khiêm nhường; lãnh đạo bằng sự tôn trọng và nâng đỡ người khác.' },
  '6-17-11': { name: 'Mất tài năng', past: 'Có tài năng đặc biệt (sáng tạo, trực giác, nghệ thuật) nhưng tự hoài nghi, sợ ánh nhìn người khác nên chọn an toàn.', present: 'Luôn thấy thiếu vắng điều gì đó dù đủ đầy, liên tục học, thử, đổi hướng nhưng chưa thấy trọn vẹn.', lesson: 'Lắng nghe tiếng gọi của linh hồn và dám thể hiện tài năng vốn có thay vì sợ hãi.' },
  '6-20-14': { name: 'Linh hồn bị hy sinh', past: 'Hy sinh bản thân vì tập thể hay nghi lễ, mang suy nghĩ chỉ có giá trị khi cứu người.', present: 'Sống vị tha thái quá, tự đặt mình làm nạn nhân hoặc kẻ cứu rỗi nên dễ kiệt sức, bị lợi dụng.', lesson: 'Học cách yêu thương mà không tự huỷ hoại; biết cứu lấy chính mình trước.' },
  '9-3-21': { name: 'Người giám thị', past: 'Người giám sát, giữ quyền kiểm soát người khác để giữ trật tự, giúp đỡ nhưng mang tâm niệm “ngươi nợ ta”.', present: 'Hay giúp đỡ, cho vay nhưng sâu thẳm mong được ghi công; gặp khó lại ít người giúp lại, như sự phản chiếu của “ơn huệ” kiểm soát.', lesson: 'Cho đi vô điều kiện, không cần ghi công; giúp đỡ là trao quyền chứ không trói buộc.' },
  '9-9-18': { name: 'Pháp sư bí ẩn', past: 'Làm pháp sư, người kết nối huyền thuật nhưng bị phép thuật phản lại gây tổn thương; thề khoá năng lượng bí ẩn.', present: 'Có năng lượng lớn nhưng ngại thể hiện, sợ quyết định hay dẫn dắt, trốn tránh sức mạnh nhưng vẫn gặp chuyện kỳ lạ.', lesson: 'Đón nhận năng lượng bản thân không sợ hãi; dùng sức mạnh đúng mục đích để sáng tạo và chữa lành.' },
  '9-12-3': { name: 'Người phụ nữ cô đơn', past: 'Người phụ nữ bị cô lập (goá phụ, bị ruồng bỏ…), chờ đợi tình yêu không thành và thề không cần ai nữa.', present: 'Độc lập mạnh mẽ, kiêu hãnh, khó mở lòng; hay vướng mối quan hệ nửa vời hoặc yêu người không thể có.', lesson: 'Cho phép mình được yêu thương; hiểu rằng độc lập không đồng nghĩa với cô đơn.' },
  '9-15-6': { name: 'Đam mê, cổ tích', past: 'Đứng giữa tình yêu bền vững và đam mê, khoái cảm ngắn ngủi rồi chọn đam mê, đánh mất mình.', present: 'Cuốn hút, năng lượng cảm xúc mạnh nhưng tình yêu dễ trắc trở, trống rỗng hoặc vướng chuyện tình song song.', lesson: 'Phân biệt đam mê và tình yêu thật; hướng năng lượng cảm xúc vào sáng tạo, nghệ thuật hoặc chữa lành.' },
  '9-18-9': { name: 'Hiến tế ma thuật', past: 'Là nạn nhân bị ép buộc, điều khiển hoặc hiến tế bởi phép thuật, nghi lễ không hiểu rõ.', present: 'Sợ bị điều khiển, sợ năng lượng lạ, sợ bị đọc tâm; đôi khi phủ nhận tâm linh, tâm lý để giữ cảm giác kiểm soát.', lesson: 'Học tin vào chính mình; hiểu rằng không ai điều khiển được nếu ta không cho phép; hoá giải thành trực giác bảo vệ.' },
  '12-19-7': { name: 'Người chiến binh', past: 'Chiến binh cầm quyền dùng sức mạnh gieo đổ vỡ và oán hận.', present: 'Sống hiền lành nhưng dễ bị kéo vào xung đột, tranh đấu ngầm hoặc vô thức chiến đấu không cần thiết.', lesson: 'Dùng sức mạnh để bảo vệ chứ không phá huỷ; giữ tâm bình an giữa bão tố.' },
  '12-16-4': { name: 'Hoàng đế', past: 'Hoàng đế quyền uy, kiêu ngạo, cai trị tuyệt đối và ra đi trong cô độc.', present: 'Khí chất mạnh, giỏi tổ chức, nắm quyền nhưng dễ cứng nhắc, bảo thủ hoặc gặp biến cố “mất ngôi”.', lesson: 'Lãnh đạo bằng trái tim; buông quyền để cùng xây dựng và tin tưởng người khác.' },
  '15-5-8': { name: 'Phản bội gia đình', past: 'Sống trong dục vọng, phản bội, khoái lạc hoặc chất gây nghiện khiến gia đình đau khổ.', present: 'Vẻ ngoài đoan chính nhưng nội tâm nhiều đam mê bất ổn; dễ vướng quan hệ phức tạp hoặc gặp người phản bội (nghiệp đối xứng).', lesson: 'Giữ lòng trung thành với người khác và chính mình; không dùng khoái lạc lấp chỗ trống, yêu một cách tỉnh thức.' },
  '15-8-11': { name: 'Bạo lực thể xác', past: 'Dùng bạo lực, sức mạnh thể chất hoặc thao túng để áp chế, gây tổn thương cho người khác.', present: 'Dễ nóng nảy, bộc phát hoặc thu hút người bạo lực, nghiện ngập đến làm gương phản chiếu.', lesson: 'Ngừng phán xét, chọn tình yêu và sự chấp nhận; chuyển hoá cơn giận thành sức mạnh bảo vệ và chữa lành.' },
  '15-20-5': { name: 'Nổi loạn', past: 'Thuộc dòng dõi quyền lực, truyền thống nhưng nổi loạn sống khác kỳ vọng, bị coi là “phản tổ”.', present: 'Gia đình có đứt gãy huyết thống, bí mật; bản thân thích tự do, hay đi ngược kỳ vọng gia đình nhưng càng xa càng nhiều thử thách.', lesson: 'Hoà giải với huyết thống và nguồn gốc; chuyển hoá sự nổi loạn thành năng lượng chữa lành, tái sinh dòng tộc.' },
  '18-3-12': { name: 'Khổ đau thể xác', past: 'Mang khiếm khuyết hay thương tổn trên thân thể khiến tách khỏi cộng đồng, oán trách và không chấp nhận thân xác.', present: 'Hoặc quá lo lắng cho cơ thể, hoặc thử thách cơ thể bằng sự mạo hiểm để chứng minh mình tự do.', lesson: 'Yêu thương và trân trọng cơ thể như người bạn đồng hành, như ngôi đền; chăm sóc và lắng nghe nó.' },
  '18-6-6': { name: 'Ma thuật tình yêu', past: 'Yêu mù quáng, dùng phép thuật tình yêu khi không được đáp lại, tước đi tự do của người khác.', present: 'Thiếu thốn tình cảm gốc rễ trong gia đình, cảm giác trống rỗng và khao khát được yêu, được lấp đầy nhưng càng tìm càng thiếu.', lesson: 'Yêu mà không kiểm soát hay chiếm hữu; cho đối phương tự do và tự đủ đầy từ bên trong.' },
  '18-6-15': { name: 'Pháp sư hắc ám', past: 'Dùng phép thuật, tâm linh để thao túng, hại người vì tư lợi.', present: 'Nhạy cảm năng lượng, có khả năng tâm linh nhưng sợ bóng tối, dễ gặp người tiêu cực.', lesson: 'Dùng năng lực tâm linh với đạo đức và tình yêu để chữa lành thay vì điều khiển.' },
  '18-9-9': { name: 'Kiến thức bí mật', past: 'Nắm giữ tri thức huyền bí, tâm linh nhưng giữ riêng cho mình vì kiêu hãnh hoặc sợ bị lợi dụng.', present: 'Trí tuệ, trực giác cao, học nhanh nhưng ngại chia sẻ, sợ bị hiểu lầm hoặc thấy mình chưa đủ giỏi.', lesson: 'Dám chia sẻ, trao đi; tin rằng tri thức chỉ sống khi được lan toả và dẫn dắt người khác.' },
  '21-4-10': { name: 'Linh hồn bị áp bức', past: 'Từng sống trong áp chế, bị phủ nhận, xem thường nên tin mình không đủ giỏi, không xứng đáng.', present: 'Dễ thu hút hoàn cảnh hay người chèn ép, lấn át (công việc, tình cảm) như lời nhắc về giá trị bản thân.', lesson: 'Dám đứng lên vì mình, tin vào giá trị và sự tự do của bản thân; không ai làm ta nhỏ bé nếu ta không cho phép.' },
  '21-7-13': { name: 'Sự huỷ diệt', past: 'Tướng quân, lãnh đạo gây thảm hoạ vì tham vọng quyền lực và sợ mất vị thế.', present: 'Hay trải qua mất mát, chia ly; có sức mạnh nhưng lại sợ chính nó.', lesson: 'Trân trọng sinh mạng; dùng quyền năng để bảo vệ, cứu người thay vì phá huỷ.' },
  '21-10-7': { name: 'Chiến binh đức tin', past: 'Chiến binh đấu tranh vì đức tin nhưng biến niềm tin thành giáo điều, mất lòng nhân.', present: 'Có lý tưởng, thích giúp đời nhưng hay mâu thuẫn nội tâm giữa niềm tin và thực tế.', lesson: 'Giữ vững niềm tin nhưng vẫn mở lòng nhân ái, dung hoà lý trí với từ tâm.' },
  '21-10-16': { name: 'Giáo sĩ tâm linh', past: 'Tu sĩ, pháp sư áp đặt niềm tin, phán xét, kiểm soát nhân danh thần linh.', present: 'Trực giác cao, tìm kiếm tâm linh mạnh nhưng dễ tự dằn vặt, khổ hạnh, thiếu niềm vui.', lesson: 'Sống với niềm tin tự nhiên, không ép buộc; lan toả tình yêu thay vì nỗi sợ.' },
};
export const karmicTailOf = (tail: [number, number, number]) => KARMIC_TAILS[[...tail].reverse().join('-')];
export { ZONE_EN, KARMIC_LESSONS_EN, KARMIC_TAILS_EN } from './matrix-en.js';
