// Rule layer: engine results → reading requests (deterministic). Also enumerates every key a rule can
// emit, which the coverage test uses.
import type { NumerologyResult } from '@laso/engines/numerology';
import type { MatrixResult } from '@laso/engines/matrix';
import type { BaziResult } from '@laso/engines/bazi';
import type { WesternResult } from '@laso/engines/western';
import type { TuviResult } from '@laso/engines/tuvi';
import type { SystemId, Theme } from './schema.js';

export interface Request { system: SystemId; key: string; themes: Theme[]; context: string; vars: Record<string, string | number> }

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

// --- requests --------------------------------------------------------------------------------
export function numerologyRequests(r: NumerologyResult): Request[] {
  // A number keeps its core meaning in every position: key = numerology.number.<n>.<position>, so the
  // chain falls back to the general text for <n> and the position is shown as context.
  const n = (key: string, label: string, theme: Theme, num: { value: number; display: string }): Request => {
    const v = num.value;
    return { system: 'numerology', key: key === 'personal_year' ? `numerology.personal_year.${v}` : `numerology.number.${v}.${key}`, themes: [theme], context: `${label} ${num.display}`, vars: { value: v, label } };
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
    out.push({ system: 'numerology', key: `numerology.karmic_debt.${k.debt}`, themes: ['growth'], context: `${label} (số ${NAME[k.number]})`, vars: { value: r[k.number].display, label } });
  }
  for (const a of r.arrows) {
    const [kind, digits] = a.split(':') as [string, string];
    out.push({ system: 'numerology', key: `numerology.arrow.${kind}.${digits}`, themes: ['mind'], context: `Mũi tên ${kind === 'full' ? '' : 'trống '}${digits}`, vars: { value: digits, label: 'Mũi tên' } });
  }
  // Full arrows the name completes: present on the combined chart but not on the birth chart alone.
  for (const a of r.combinedArrows.filter((x) => x.startsWith('full:') && !r.arrows.includes(x))) {
    const digits = a.slice(5);
    out.push({ system: 'numerology', key: `numerology.arrow.full.${digits}`, themes: ['mind'], context: `Mũi tên ${digits} (biểu đồ tổng hợp, tên bù đủ)`, vars: { value: digits, label: 'Mũi tên' } });
  }
  // The pinnacle and challenge of the current period.
  const now = (x: { from: number; to: number | null }) => r.age >= x.from && (x.to === null || r.age <= x.to);
  const span = (x: { from: number; to: number | null }) => (x.to === null ? `từ ${x.from} tuổi` : `${x.from}–${x.to} tuổi`);
  const pi = Math.max(0, r.pinnacles.findIndex(now)), ci = Math.max(0, r.challenges.findIndex(now));
  const pn = r.pinnacles[pi]!, ch = r.challenges[ci]!;
  out.push({ system: 'numerology', key: `numerology.pinnacle.${pn.value}`, themes: ['now'], context: `Đỉnh cao ${pi + 1} (${span(pn)}): số ${pn.display}`, vars: { value: pn.display, label: 'Đỉnh cao' } });
  out.push({ system: 'numerology', key: `numerology.challenge.${ch.value}`, themes: ['growth'], context: `Thử thách ${ci + 1} (${span(ch)}): số ${ch.value}`, vars: { value: ch.value, label: 'Thử thách' } });
  for (const d of r.karmicLessons) out.push({ system: 'numerology', key: `numerology.lesson.${d}`, themes: ['growth'], context: `Tên thiếu số ${d}`, vars: { value: d, label: 'Số thiếu' } });
  for (const d of r.hiddenPassion.slice(0, 2)) out.push({ system: 'numerology', key: `numerology.passion.${d}`, themes: ['core'], context: `Số đam mê ẩn ${d}`, vars: { value: d, label: 'Đam mê ẩn' } });
  out.push({ system: 'numerology', key: `numerology.balance.${r.balance.value}`, themes: ['emotion'], context: `Số cân bằng ${r.balance.value}`, vars: { value: r.balance.value, label: 'Số cân bằng' } });
  return out;
}

const MATRIX_POS: [keyof MatrixResult | 'personal', string, string, Theme][] = [
  ['E', 'center', 'Năng lượng trung tâm', 'core'],
  ['A', 'self', 'Cách bạn nhìn chính mình', 'core'],
  ['B', 'others', 'Cách người khác nhìn bạn', 'relationships'],
  ['D', 'lesson', 'Bài học chính', 'growth'],
  ['personal', 'purpose', 'Mục đích cá nhân', 'career'],
];
export function matrixRequests(r: MatrixResult): Request[] {
  return MATRIX_POS.map(([k, pos, label, theme]) => {
    const v = k === 'personal' ? r.purposes.personal.value : (r[k] as { value: number }).value;
    return { system: 'matrix', key: `matrix.energy.${v}.${pos}`, themes: [theme], context: `${label}: năng lượng ${v}`, vars: { value: v, label } };
  });
}

export function baziRequests(r: BaziResult): Request[] {
  const s = r.pillars.day.stem;
  const out: Request[] = [
    { system: 'bazi', key: `bazi.day_master.${STEM_SLUG[s]}`, themes: ['core'], context: `Nhật chủ ${STEM_VI[s]} (${r.dayMaster.element})`, vars: { value: STEM_VI[s]! } },
    { system: 'bazi', key: `bazi.strength.${r.strength.verdict === 'vượng' ? 'vuong' : 'nhuoc'}`, themes: ['growth'], context: `Nhật chủ ${r.strength.verdict}`, vars: { value: r.strength.verdict, elements: r.usefulElements.elements.join(', ') } },
  ];
  for (const [el, count] of Object.entries(r.elements))
    if (count === 0) out.push({ system: 'bazi', key: `bazi.element.lacking.${ELEMENT_SLUG[el]}`, themes: ['growth'], context: `Thiếu hành ${el}`, vars: { value: el } });
  if (r.annual) {
    const stem = (((r.annual.year - 4) % 10) + 10) % 10;
    const god = tenGodName(s, stem);
    out.push({ system: 'bazi', key: `bazi.annual.ten_god.${TEN_GOD_SLUG[god]}`, themes: ['now'], context: `Năm ${r.annual.name}: ${god}`, vars: { value: god, year: r.annual.year } });
  }
  return out;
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
    if (theme) out.push({ system: 'western', key: `western.planet.${p.body.toLowerCase()}.${SIGN_SLUG[p.sign]}`, themes: [theme], context: `${p.name} ở ${p.signName}`, vars: { value: p.signName, planet: p.name } });
  }
  if (r.angles) {
    const s = Math.floor(r.angles.asc / 30), name = SIGN_NAMES[s]!;
    out.push({ system: 'western', key: `western.asc.${SIGN_SLUG[s]}`, themes: ['relationships'], context: `Cung Mọc ở ${name}`, vars: { value: name } });
  }
  const els = Object.entries(r.distribution.element).sort((a, b) => b[1] - a[1]);
  if (els[0] && els[1] && els[0][1] > els[1][1]) out.push({ system: 'western', key: `western.element.dominant.${els[0][0]}`, themes: ['core'], context: `Nguyên tố ${ELEMENT_VI[els[0][0]]} nổi trội`, vars: { value: ELEMENT_VI[els[0][0]]! } });
  return out;
}
const SIGN_NAMES = ['Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'];

export function tuviRequests(r: TuviResult): Request[] {
  const out: Request[] = [];
  for (const p of r.palaces) {
    const slug = PALACE_SLUG[p.name]!, theme = TUVI_PALACES[slug];
    if (!theme) continue;
    if (!p.majorStars.length) {
      out.push({ system: 'tuvi', key: `tuvi.palace.${slug}.empty`, themes: [theme], context: `Cung ${p.name} (${p.branchName}) vô chính diệu`, vars: { palace: p.name } });
      continue;
    }
    for (const s of p.majorStars)
      out.push({
        system: 'tuvi', key: `tuvi.star.${snake(s.key)}.${slug}${s.brightness ? `.${BRIGHT_SLUG[s.brightness]}` : ''}`, themes: [theme],
        context: `${s.name} ${s.brightness ? `(${BRIGHT_VI[s.brightness]}) ` : ''}tại cung ${p.name}`, vars: { star: s.name, palace: p.name },
      });
  }
  // Ngũ hành: Bản mệnh element vs each read palace's element; âm dương of year vs Mệnh palace.
  for (const p of r.palaces) {
    const slug = PALACE_SLUG[p.name]!, theme = TUVI_PALACES[slug];
    if (!theme) continue;
    out.push({
      system: 'tuvi', key: `tuvi.element.relation.${p.menhRelation}.${slug}`, themes: [theme], context: `Cung ${p.name}: hành ${p.element} · Bản mệnh hành ${r.banMenh.element}`,
      vars: { palace: p.name, palaceElement: p.element, menhElement: r.banMenh.element, area: TUVI_AREA[slug]! },
    });
  }
  out.push({ system: 'tuvi', key: `tuvi.amduong.${r.amDuongMenh === 'thuận lý' ? 'thuan' : 'nghich'}`, themes: ['core'], context: `Năm ${r.yearYang ? 'dương' : 'âm'}, cung Mệnh ${r.palaces[r.menhPalace]!.yang ? 'dương' : 'âm'}`, vars: {} });
  if (r.annual) {
    const p = r.palaces[r.annual.tieuHanPalace]!;
    out.push({ system: 'tuvi', key: `tuvi.annual.tieu_han.${PALACE_SLUG[p.name]}`, themes: ['now'], context: `Năm ${r.annual.year}: tiểu hạn tại cung ${p.name}`, vars: { palace: p.name, year: r.annual.year } });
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
  return z.points.map(([id, role, pos]) => {
    const v = MATRIX_POINT_VALUE[id](r);
    return { system: 'matrix', key: pos ? `matrix.energy.${v}.${pos}` : `matrix.energy.${v}`, themes: [z.theme], context: role, vars: { value: v, label: z.title } };
  });
}
