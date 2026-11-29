// Tử Vi Đẩu Số, Vietnamese school. Placement rules ported from lasotuvi (MIT, © 2016 doanguyen,
// https://github.com/doanguyen/lasotuvi), which follows Thiên Lương's "Số Tử Vi dưới mắt khoa học";
// the default Tứ Hóa table follows the common Vietnamese verse (see TU_HOA). Input is the
// Vietnamese lunar date from BirthMoment, never the Chinese calendar.
//
// Internally palaces are numbered 1–12 = Tý … Hợi exactly as in lasotuvi, to keep the port
// line-for-line checkable; the output uses 0–11.
import { z } from 'zod';
import type { BirthMoment } from '../time/index.js';
import { STEMS, BRANCHES, ELEMENTS, NAYIN, NAYIN_ELEMENT, BRANCH_ELEMENT, nayinOf } from '../bazi/ganzhi.js';
import starsData from './data/stars.json' with { type: 'json' };
import brightnessData from './data/brightness.json' with { type: 'json' };

type StarKey = keyof typeof starsData.stars;
const STARS = starsData.stars as Record<StarKey, { id: number; name: string; element: string; kind: number; group: string }>;
const BRIGHT = brightnessData.table as Record<string, (string | null)[]>;

/** Tứ Hóa (Lộc, Quyền, Khoa, Kỵ) by year stem. Two tables differ only for Canh and Nhâm. */
export const TU_HOA = {
  /** Common Vietnamese verse: Canh Nhật Vũ Âm Đồng; Nhâm Lương Tử Phụ (Tả Phù) Vũ. */
  vietnam: [
    ['LiemTrinh', 'PhaQuan', 'VuKhuc', 'ThaiDuong'], ['ThienCo', 'ThienLuong', 'TuVi', 'ThaiAm'],
    ['ThienDong', 'ThienCo', 'VanXuong', 'LiemTrinh'], ['ThaiAm', 'ThienDong', 'ThienCo', 'CuMon'],
    ['ThamLang', 'ThaiAm', 'HuuBat', 'ThienCo'], ['VuKhuc', 'ThamLang', 'ThienLuong', 'VanKhuc'],
    ['ThaiDuong', 'VuKhuc', 'ThaiAm', 'ThienDong'], ['CuMon', 'ThaiDuong', 'VanKhuc', 'VanXuong'],
    ['ThienLuong', 'TuVi', 'TaPhu', 'VuKhuc'], ['PhaQuan', 'CuMon', 'ThaiAm', 'ThamLang'],
  ],
  /** Thiên Lương (as in lasotuvi): Canh Nhật Vũ Đồng Âm; Nhâm Lương Tử Phủ (Thiên Phủ) Vũ. */
  thienLuong: [
    ['LiemTrinh', 'PhaQuan', 'VuKhuc', 'ThaiDuong'], ['ThienCo', 'ThienLuong', 'TuVi', 'ThaiAm'],
    ['ThienDong', 'ThienCo', 'VanXuong', 'LiemTrinh'], ['ThaiAm', 'ThienDong', 'ThienCo', 'CuMon'],
    ['ThamLang', 'ThaiAm', 'HuuBat', 'ThienCo'], ['VuKhuc', 'ThamLang', 'ThienLuong', 'VanKhuc'],
    ['ThaiDuong', 'VuKhuc', 'ThienDong', 'ThaiAm'], ['CuMon', 'ThaiDuong', 'VanKhuc', 'VanXuong'],
    ['ThienLuong', 'TuVi', 'ThienPhu', 'VuKhuc'], ['PhaQuan', 'CuMon', 'ThaiAm', 'ThamLang'],
  ],
} as const;

export const TuviOptions = z.object({
  tuHoa: z.enum(['vietnam', 'thienLuong']).default('vietnam'),
  /** Thiên Khôi / Thiên Việt by year stem. 'verse': "Giáp Mậu Canh ngưu dương, Ất Kỷ thử hầu hương, Bính Đinh trư kê vị,
   *  Nhâm Quý thố xà tàng, Lục Tân phùng mã hổ" (most quoted; also iztro). 'thienLuong': lasotuvi's table, which swaps
   *  Khôi/Việt for Đinh, Mậu, Canh, Nhâm. 'canhTan': the other common verse, "Canh Tân phùng Mã Hổ" (tuvi.cohoc.net). */
  khoiViet: z.enum(['verse', 'canhTan', 'thienLuong']).default('verse'),
  /** Thiên Giải: tháng Giêng ở Thân, đếm thuận. 'step' = one palace a month (most calculators, e.g. tuvi.cohoc.net);
   *  'thienLuong' = skipping a palace each month, as in Thiên Lương / lasotuvi. */
  thienGiai: z.enum(['step', 'thienLuong']).default('step'),
  /** Leap month: 'same' = count as the month it repeats (lasotuvi); 'split15' = days 1–15 that month, 16+ the next. */
  leapMonth: z.enum(['same', 'split15']).default('same'),
  /** Year for lưu niên (annual view). */
  forYear: z.number().int().min(1800).max(2300).optional(),
});
export type TuviOptions = z.input<typeof TuviOptions>;

const Star = z.object({ key: z.string(), id: z.number().int(), name: z.string(), element: z.string(), kind: z.number().int(), brightness: z.string().nullable() });
const Palace = z.object({
  /** Ngũ hành and âm dương of the palace's earthly branch. */
  element: z.string(), yang: z.boolean(),
  /** Relation between the Bản mệnh element and this palace's element. */
  menhRelation: z.enum(['hoa', 'menh_sinh_cung', 'cung_sinh_menh', 'menh_khac_cung', 'cung_khac_menh']),
  branch: z.number().int(), branchName: z.string(), name: z.string(), isBody: z.boolean(),
  /** Heavenly stem of the palace (Ngũ Hổ Độn from the year stem), e.g. "Bính" for Dần in a Giáp year. */
  stem: z.string(),
  majorStars: z.array(Star), stars: z.array(Star), tuan: z.boolean(), triet: z.boolean(),
  /** Starting age (tuổi mụ) of the 10-year đại hạn in this palace. */
  daiHan: z.number().int(),
  /** Year branch whose tiểu hạn falls in this palace. */
  tieuHan: z.string(),
});
export const TuviResult = z.object({
  lunar: z.object({ year: z.number().int(), month: z.number().int(), day: z.number().int(), leap: z.boolean(), monthUsed: z.number().int() }),
  yearCanChi: z.string(), hour: z.string(), gender: z.enum(['male', 'female']),
  menhPalace: z.number().int(), thanPalace: z.number().int(),
  cuc: z.object({ number: z.number().int(), name: z.string(), element: z.string() }),
  banMenh: z.object({ name: z.string(), element: z.string() }),
  cucMenhRelation: z.string(),
  /** Âm dương of the birth year vs the Mệnh palace: thuận lý when they match. */
  yearYang: z.boolean(), amDuongMenh: z.enum(['thuận lý', 'nghịch lý']),
  menhChu: z.string(), thanChu: z.string(),
  palaces: z.array(Palace).length(12),
  annual: z.object({
    year: z.number().int(), age: z.number().int(), canChi: z.string(), daiHanPalace: z.number().int(), tieuHanPalace: z.number().int(), thaiTuePalace: z.number().int(),
    /** Lưu Tứ Hóa of the year: which star takes each hóa, and its palace (branch index). */
    tuHoa: z.array(z.object({ hoa: z.string(), star: z.string(), palace: z.number().int() })),
    /** Lưu sao of the year (branch index of each). */
    stars: z.array(z.object({ key: z.string(), name: z.string(), palace: z.number().int() })),
  }).optional(),
  method: z.array(z.string()),
});
export type TuviResult = z.infer<typeof TuviResult>;

/** lasotuvi element codes → names. */
const STAR_ELEMENT: Record<string, string> = { K: 'Kim', M: 'Mộc', T: 'Thủy', H: 'Hỏa', O: 'Thổ' };
/** Relation of element a (Bản mệnh) to element b (palace), in generating order Mộc→Hỏa→Thổ→Kim→Thủy. */
export function elementRelation(a: number, b: number) {
  if (a === b) return 'hoa' as const;
  if ((a + 1) % 5 === b) return 'menh_sinh_cung' as const;
  if ((b + 1) % 5 === a) return 'cung_sinh_menh' as const;
  if ((a + 2) % 5 === b) return 'menh_khac_cung' as const;
  return 'cung_khac_menh' as const;
}
const PALACE_NAMES = ['Mệnh', 'Phụ mẫu', 'Phúc đức', 'Điền trạch', 'Quan lộc', 'Nô bộc', 'Thiên di', 'Tật ách', 'Tài bạch', 'Tử tức', 'Phu thê', 'Huynh đệ'];
const MENH_CHU = ['Tham lang', 'Cự môn', 'Lộc tồn', 'Văn khúc', 'Liêm trinh', 'Vũ khúc', 'Phá quân', 'Vũ khúc', 'Liêm trinh', 'Văn khúc', 'Lộc tồn', 'Cự môn'];
const THAN_CHU = ['Linh tinh', 'Thiên tướng', 'Thiên lương', 'Thiên đồng', 'Văn xương', 'Thiên cơ', 'Hỏa tinh', 'Thiên tướng', 'Thiên lương', 'Thiên đồng', 'Văn xương', 'Thiên cơ'];
const CUC_OF_ELEMENT = [3, 6, 5, 4, 2]; // Mộc 3, Hỏa 6, Thổ 5, Kim 4, Thủy 2
const CUC_NAME: Record<number, string> = { 2: 'Thủy nhị cục', 3: 'Mộc tam cục', 4: 'Kim tứ cục', 5: 'Thổ ngũ cục', 6: 'Hỏa lục cục' };

/** lasotuvi dichCung: move along the 12 palaces (1–12). */
const dc = (start: number, ...moves: number[]) => {
  const v = (((start + moves.reduce((a, b) => a + b, 0)) % 12) + 12) % 12;
  return v === 0 ? 12 : v;
};
const distance = (a: number, b: number, dir: number) => (dir === 1 ? (a - b + 12) % 12 : (b - a + 12) % 12);

function tuViPosition(cuc: number, day: number) {
  let c = cuc, dan = 3;
  while (c < day) { c += cuc; dan += 1; }
  let diff = c - day;
  if (diff % 2 === 1) diff = -diff;
  return dc(dan, diff);
}

export class TuviNeedsHourError extends Error {}

export function tuvi(m: BirthMoment, rawOpts: TuviOptions = {}): TuviResult {
  const o = TuviOptions.parse(rawOpts);
  if (m.chart.hourBranch === null) throw new TuviNeedsHourError('Tử Vi cần giờ sinh: hãy chọn một giờ (hoặc xem lần lượt 12 giờ).');
  const { year, month, day, leap } = m.lunar;
  const tt = leap && o.leapMonth === 'split15' && day > 15 ? (month % 12) + 1 : month;
  const nn = day, gio = m.chart.hourBranch + 1;
  const canNam = (((year + 6) % 10) + 10) % 10 + 1; // 1 = Giáp
  const chiNam = (((year + 8) % 12) + 12) % 12 + 1; // 1 = Tý
  const gioiTinh = m.input.gender === 'male' ? 1 : -1;
  const amDuongNam = canNam % 2 === 1 ? 1 : -1;
  const amDuongNamNu = gioiTinh * amDuongNam;

  const pos = new Map<StarKey, number>();
  const put = (cung: number, ...keys: StarKey[]) => keys.forEach((k) => pos.set(k, cung));

  // Mệnh, Thân
  const cungMenh = dc(3, tt - 1, -gio + 1), cungThan = dc(3, tt - 1, gio - 1);
  const cungOf = (i: number) => dc(cungMenh, i); // i-th palace after Mệnh

  // Cục: nạp âm of the Mệnh palace's stem-branch
  const canThangGieng = (canNam * 2 + 1) % 10;
  let canThangMenh = ((((cungMenh - 3) % 12) + 12) % 12 + canThangGieng) % 10;
  if (canThangMenh === 0) canThangMenh = 10;
  const cucEl = NAYIN_ELEMENT[nayinOf(canThangMenh - 1, cungMenh - 1)]!;
  const cuc = CUC_OF_ELEMENT[cucEl]!;

  // Tử Vi and Thiên Phủ groups
  const tv = tuViPosition(cuc, nn);
  put(tv, 'saoTuVi'); put(dc(tv, 4), 'saoLiemTrinh'); put(dc(tv, 7), 'saoThienDong'); put(dc(tv, 8), 'saoVuKhuc');
  put(dc(tv, 9), 'saoThaiDuong'); put(dc(tv, 11), 'saoThienCo');
  const tp = dc(3, 3 - tv);
  put(tp, 'saoThienPhu'); put(dc(tp, 1), 'saoThaiAm'); put(dc(tp, 2), 'saoThamLang'); put(dc(tp, 3), 'saoCuMon');
  put(dc(tp, 4), 'saoThienTuong'); put(dc(tp, 5), 'saoThienLuong'); put(dc(tp, 6), 'saoThatSat'); put(dc(tp, 10), 'saoPhaQuan');

  // Vòng Lộc Tồn (Bác Sĩ)
  const LOC_TON = [3, 4, 6, 7, 6, 7, 9, 10, 12, 1];
  const lt = LOC_TON[canNam - 1]!;
  put(lt, 'saoLocTon', 'saoBacSy');
  (['saoLucSi', 'saoThanhLong', 'saoTieuHao', 'saoTuongQuan', 'saoTauThu', 'saoPhiLiem', 'saoHyThan', 'saoBenhPhu', 'saoDaiHao', 'saoPhucBinh', 'saoQuanPhu2'] as StarKey[])
    .forEach((k, i) => put(dc(lt, (i + 1) * amDuongNamNu), k));

  // Vòng Thái Tuế
  const ring: StarKey[][] = [['saoThaiTue'], ['saoThieuDuong', 'saoThienKhong'], ['saoTangMon'], ['saoThieuAm'], ['saoQuanPhu3'], ['saoTuPhu', 'saoNguyetDuc'],
    ['saoTuePha'], ['saoLongDuc'], ['saoBachHo'], ['saoPhucDuc', 'saoThienDuc'], ['saoDieuKhach'], ['saoTrucPhu']];
  ring.forEach((ks, i) => put(dc(chiNam, i), ...ks));

  // Vòng Tràng Sinh (dương nam / âm nữ thuận)
  const ts = cuc === 6 ? 3 : cuc === 4 ? 6 : cuc === 3 ? 12 : 9;
  (['saoTrangSinh', 'saoMocDuc', 'saoQuanDoi', 'saoLamQuan', 'saoDeVuong', 'saoSuy', 'saoBenh', 'saoTu', 'saoMo', 'saoTuyet'] as StarKey[])
    .forEach((k, i) => put(dc(ts, amDuongNamNu * i), k));
  // …Tuyệt, Thai, Dưỡng, then back to Tràng Sinh: Dưỡng is the palace just before it. lasotuvi has these two swapped.
  put(dc(ts, -2 * amDuongNamNu), 'saoThai'); put(dc(ts, -amDuongNamNu), 'saoDuong');

  // Lục sát and paired stars
  put(dc(lt, -1), 'saoDaLa'); put(dc(lt, 1), 'saoKinhDuong');
  const kiep = dc(11, gio);
  put(kiep, 'saoDiaKiep'); put(dc(12, 12 - kiep), 'saoDiaKhong');
  // Dần Ngọ Tuất: Hỏa Sửu, Linh Mão · Thân Tý Thìn: Hỏa Dần, Linh Tuất · Tỵ Dậu Sửu: Hỏa Mão, Linh Tuất (lasotuvi swaps
  // these two) · Hợi Mão Mùi: Hỏa Dậu, Linh Tuất.
  const [hoaStart, linhStart] = [3, 7, 11].includes(chiNam) ? [2, 4] : [1, 5, 9].includes(chiNam) ? [3, 11] : [6, 10, 2].includes(chiNam) ? [4, 11] : [10, 11];
  if (amDuongNamNu === -1) { put(dc(hoaStart + 1, -gio), 'saoHoaTinh'); put(dc(linhStart - 1, gio), 'saoLinhTinh'); }
  else { put(dc(hoaStart - 1, gio), 'saoHoaTinh'); put(dc(linhStart + 1, -gio), 'saoLinhTinh'); }

  const longTri = dc(5, chiNam - 1);
  put(longTri, 'saoLongTri'); put(dc(2, 2 - longTri), 'saoPhuongCac', 'saoGiaiThan');
  const taPhu = dc(5, tt - 1);
  put(taPhu, 'saoTaPhu'); put(dc(2, 2 - taPhu), 'saoHuuBat');
  const vanKhuc = dc(5, gio - 1), vanXuong = dc(2, 2 - vanKhuc);
  put(vanKhuc, 'saoVanKhuc'); put(vanXuong, 'saoVanXuong');
  const tamThai = dc(5, tt + nn - 2);
  put(tamThai, 'saoTamThai'); put(dc(2, 2 - tamThai), 'saoBatToa');
  const anQuang = dc(vanXuong, nn - 2);
  put(anQuang, 'saoAnQuang'); put(dc(2, 2 - anQuang), 'saoThienQuy');
  const khoi = (o.khoiViet === 'verse' ? [2, 1, 12, 12, 2, 1, 2, 7, 4, 4] : o.khoiViet === 'canhTan' ? [2, 1, 12, 12, 2, 1, 7, 7, 4, 4]
    : [2, 1, 12, 10, 8, 1, 8, 7, 6, 4])[canNam - 1]!;
  put(khoi, 'saoThienKhoi'); put(dc(5, 5 - khoi), 'saoThienViet');
  put(dc(7, chiNam - 1), 'saoThienHu'); put(dc(7, -chiNam + 1), 'saoThienKhoc');
  put(dc(cungMenh, chiNam - 1), 'saoThienTai'); put(dc(cungThan, chiNam - 1), 'saoThienTho');
  const hongLoan = dc(4, -chiNam + 1);
  put(hongLoan, 'saoHongLoan'); put(dc(hongLoan, 6), 'saoThienHy');
  put([8, 5, 6, 3, 4, 10, 12, 10, 11, 7][canNam - 1]!, 'saoThienQuan'); put([10, 9, 1, 12, 4, 3, 7, 6, 7, 6][canNam - 1]!, 'saoThienPhuc');
  const hinh = dc(10, tt - 1);
  put(hinh, 'saoThienHinh'); put(dc(hinh, 4), 'saoThienRieu', 'saoThienY');
  const coThan = [12, 1, 2].includes(chiNam) ? 3 : [3, 4, 5].includes(chiNam) ? 6 : [6, 7, 8].includes(chiNam) ? 9 : 12;
  put(coThan, 'saoCoThan'); put(dc(coThan, -4), 'saoQuaTu');
  const vanTinh = dc(pos.get('saoKinhDuong')!, 2), duongPhu = dc(vanTinh, 2);
  put(vanTinh, 'saoVanTinh'); put(duongPhu, 'saoDuongPhu'); put(dc(duongPhu, 3), 'saoQuocAn');
  put(dc(vanKhuc, 2), 'saoThaiPhu'); put(dc(vanKhuc, -2), 'saoPhongCao');
  put(dc(9, o.thienGiai === 'thienLuong' ? 2 * tt - 2 : tt - 1), 'saoThienGiai'); put(dc(taPhu, 3), 'saoDiaGiai');
  put(5, 'saoThienLa'); put(11, 'saoDiaVong'); put(cungOf(5), 'saoThienThuong'); put(cungOf(7), 'saoThienSu');
  const ma = [6, 3, 12, 9][chiNam % 4]!;
  put(ma, 'saoThienMa'); put(dc(ma, 2), 'saoHoaCai'); put(dc(ma, 3), 'saoKiepSat'); put(dc(ma, 7), 'saoDaoHoa');
  // Tý Ngọ Mão Dậu: Tỵ · Dần Thân Tỵ Hợi: Dậu · Thìn Tuất Sửu Mùi: Sửu (lasotuvi swaps Tỵ and Dậu).
  put([10, 6, 2][chiNam % 3]!, 'saoPhaToai');
  put(dc(chiNam, -tt + gio), 'saoDauQuan');
  put([10, 11, 8, 5, 6, 7, 9, 4, 12, 3][canNam - 1]!, 'saoLuuHa'); put([6, 7, 1, 6, 7, 9, 3, 7, 10, 11][canNam - 1]!, 'saoThienTru');

  // Tứ Hóa
  const hoaKeys: StarKey[] = ['saoHoaLoc', 'saoHoaQuyen', 'saoHoaKhoa', 'saoHoaKy'];
  const hoaOf = (stem: number) => TU_HOA[o.tuHoa][stem - 1]!.map((s) => pos.get(`sao${s}` as StarKey)!);
  hoaOf(canNam).forEach((c, i) => put(c, hoaKeys[i]!));

  // Tuần, Triệt
  const endTuan = dc(chiNam, 10 - canNam), tuan1 = dc(endTuan, 1), tuan = [tuan1, dc(tuan1, 1)];
  const triet = [[9, 10], [7, 8], [5, 6], [3, 4], [1, 2]][(canNam - 1) % 5]!;

  // Đại hạn, tiểu hạn
  const daiDir = gioiTinh * (chiNam % 2 === 1 ? 1 : -1);
  const khoiHan = dc(11, -3 * (chiNam - 1));
  const cungTy1 = dc(khoiHan, -gioiTinh * (chiNam - 1));

  const starOut = (k: StarKey, cung: number) => {
    const s = STARS[k], b = BRIGHT[String(s.id)]?.[cung] ?? null;
    return { key: k.replace(/^sao/, ''), id: s.id, name: s.name, element: STAR_ELEMENT[s.element] ?? s.element, kind: s.kind, brightness: b };
  };
  const banMenhIdx = nayinOf(canNam - 1, chiNam - 1), menhEl = NAYIN_ELEMENT[banMenhIdx]!;
  const palaces = Array.from({ length: 12 }, (_, i) => {
    const cung = i + 1;
    const here = [...pos].filter(([, c]) => c === cung).map(([k]) => starOut(k, cung)).sort((a, b) => a.id - b.id);
    return {
      branch: i, branchName: BRANCHES[i]!, name: PALACE_NAMES[(cung - cungMenh + 12) % 12]!, isBody: cung === cungThan,
      stem: STEMS[(((cung - 3 + 12) % 12) + canThangGieng + 9) % 10]!,
      element: ELEMENTS[BRANCH_ELEMENT[i]!]!, yang: i % 2 === 0, menhRelation: elementRelation(menhEl, BRANCH_ELEMENT[i]!),
      majorStars: here.filter((s) => s.kind === 1), stars: here.filter((s) => s.kind !== 1),
      tuan: tuan.includes(cung), triet: triet.includes(cung),
      daiHan: cuc + distance(cung, cungMenh, daiDir) * 10,
      tieuHan: BRANCHES[distance(cung, cungTy1, gioiTinh)]!,
    };
  });

  const rel = menhEl === cucEl ? 'Cục hòa Bản Mệnh' : (menhEl + 1) % 5 === cucEl ? 'Bản Mệnh sinh Cục' : (cucEl + 1) % 5 === menhEl ? 'Cục sinh Bản Mệnh'
    : (menhEl + 2) % 5 === cucEl ? 'Bản Mệnh khắc Cục' : 'Cục khắc Bản Mệnh';

  let annual: TuviResult['annual'];
  if (o.forYear !== undefined) {
    const age = o.forYear - year + 1;
    const yb = (((o.forYear + 8) % 12) + 12) % 12, ys = (((o.forYear + 6) % 10) + 10) % 10 + 1;
    const dh = palaces.find((p) => age >= p.daiHan && age < p.daiHan + 10);
    // Lưu sao: the same placement rules as the natal stars, driven by the year's stem and branch.
    const luuLt = LOC_TON[ys - 1]!, luuMa = [6, 3, 12, 9][(yb + 1) % 4]!;
    annual = {
      year: o.forYear, age, canChi: `${STEMS[ys - 1]} ${BRANCHES[yb]}`, daiHanPalace: dh?.branch ?? -1,
      tieuHanPalace: palaces.find((p) => p.tieuHan === BRANCHES[yb])!.branch, thaiTuePalace: yb,
      tuHoa: TU_HOA[o.tuHoa][ys - 1]!.map((st, i) => ({ hoa: ['Lộc', 'Quyền', 'Khoa', 'Kỵ'][i]!, star: STARS[`sao${st}` as StarKey].name, palace: pos.get(`sao${st}` as StarKey)! - 1 })),
      stars: [
        { key: 'LuuThaiTue', name: 'Lưu Thái Tuế', palace: yb },
        { key: 'LuuLocTon', name: 'Lưu Lộc Tồn', palace: luuLt - 1 },
        { key: 'LuuKinhDuong', name: 'Lưu Kình Dương', palace: dc(luuLt, 1) - 1 },
        { key: 'LuuDaLa', name: 'Lưu Đà La', palace: dc(luuLt, -1) - 1 },
        { key: 'LuuThienMa', name: 'Lưu Thiên Mã', palace: luuMa - 1 },
      ],
    };
  }

  const method = [
    `Âm lịch Việt Nam (${m.lunar.calendarLabel}); năm ${STEMS[canNam - 1]} ${BRANCHES[chiNam - 1]}, tháng ${month}${leap ? ' nhuận' : ''}, ngày ${day}, giờ ${BRANCHES[gio - 1]}.`,
    'Quy tắc an sao: trường phái Việt Nam, port từ lasotuvi (MIT) theo cụ Thiên Lương; độ sáng (miếu/vượng/đắc/bình/hãm) theo cùng nguồn.',
    `Khôi Việt: ${o.khoiViet === 'verse' ? 'theo câu “Giáp Mậu Canh ngưu dương …”' : o.khoiViet === 'canhTan' ? 'theo câu “… Canh Tân phùng Mã Hổ”' : 'theo bảng của lasotuvi (Thiên Lương)'}.`,
    `Thiên Giải: ${o.thienGiai === 'step' ? 'tháng Giêng ở Thân, đếm thuận mỗi tháng một cung' : 'theo Thiên Lương, đếm thuận nhảy cung'}.`,
    `Tứ Hóa: ${o.tuHoa === 'vietnam' ? 'bảng phổ biến ở Việt Nam (Canh: Nhật Vũ Âm Đồng; Nhâm: Lương Tử Phụ Vũ)' : 'theo cụ Thiên Lương (Canh: Nhật Vũ Đồng Âm; Nhâm: Lương Tử Phủ Vũ)'}.`,
  ];
  if (leap) method.push(o.leapMonth === 'same' ? 'Tháng nhuận tính như tháng thường cùng số.' : 'Tháng nhuận: ngày 1–15 tính tháng đó, từ ngày 16 tính tháng sau.');

  return TuviResult.parse({
    lunar: { year, month, day, leap, monthUsed: tt }, yearCanChi: `${STEMS[canNam - 1]} ${BRANCHES[chiNam - 1]}`, hour: BRANCHES[gio - 1], gender: m.input.gender,
    menhPalace: cungMenh - 1, thanPalace: cungThan - 1,
    cuc: { number: cuc, name: CUC_NAME[cuc], element: ELEMENTS[cucEl] },
    banMenh: { name: NAYIN[banMenhIdx], element: ELEMENTS[menhEl] }, cucMenhRelation: rel,
    yearYang: (chiNam - 1) % 2 === 0, amDuongMenh: ((chiNam - 1) % 2 === 0) === ((cungMenh - 1) % 2 === 0) ? 'thuận lý' : 'nghịch lý',
    menhChu: MENH_CHU[chiNam - 1], thanChu: THAN_CHU[chiNam - 1],
    palaces, ...(annual ? { annual } : {}), method,
  });
}
