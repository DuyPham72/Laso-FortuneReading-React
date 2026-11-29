import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { astro } from 'iztro';
import { normalizeBirth } from '../time/index.js';
import { tuvi, TU_HOA, TuviNeedsHourError } from './index.js';
import golden from './golden-lasotuvi.json' with { type: 'json' };
import cohoc from './golden-cohoc.json' with { type: 'json' };

const HANOI = { name: 'Hà Nội', lat: 21.025, lon: 105.841, country: 'VN' as const };
/** BirthMoment from a Vietnamese lunar date and hour branch (1 = Tý … 12 = Hợi). */
const moment = (y: number, m: number, d: number, gio: number, gender: 'male' | 'female', leap = false) =>
  normalizeBirth({ date: { kind: 'lunar', y, m, d, leap }, time: { h: 2 * (gio - 1), mi: 0 }, gender, place: HANOI });

/** lasotuvi swaps Thai (49) and Dưỡng (50) in the Tràng Sinh ring (…Tuyệt, Thai, Dưỡng, Tràng Sinh); tuvi.cohoc.net and the
 *  books have Dưỡng just before Tràng Sinh. Correct the fixture rather than copy the bug. */
const swapThaiDuong = (stars: [number, string | null][]) =>
  stars.map(([id, b]) => [id === 49 ? 50 : id === 50 ? 49 : id, b]).sort((a, b) => (a[0] as number) - (b[0] as number));

/** Stars lasotuvi places against the verse (checked with tuvi.cohoc.net and iztro): Hỏa Tinh and Linh Tinh in Tỵ Dậu Sửu years,
 *  Phá Toái. Covered by the tuvi.cohoc.net golden test instead. */
const LASO_BUGS = new Set([55, 56, 99]);
// lasotuvi also swaps Thai/Dưỡng (fixed above) and has no Thiên Phủ brightness row (id 7, compared as null).

describe(`vs ${golden.source} — every star, brightness, palace, đại/tiểu hạn, Tuần/Triệt`, () => {
  for (const c of golden.cases) {
    const [y, m, d] = c.lunar as [number, number, number];
    it(`${d}/${m}/${y} giờ ${c.gio} ${c.gender === 1 ? 'nam' : 'nữ'}`, () => {
      const r = tuvi(moment(y, m, d, c.gio, c.gender === 1 ? 'male' : 'female'), { tuHoa: 'thienLuong', khoiViet: 'thienLuong', thienGiai: 'thienLuong' });
      expect(r.menhPalace + 1).toBe(c.menh);
      expect(r.thanPalace + 1).toBe(c.than);
      r.palaces.forEach((p, i) => {
        const ref = c.palaces[i]!;
        const ours = [...p.majorStars, ...p.stars].filter((s) => !LASO_BUGS.has(s.id)).map((s) => [s.id, s.id === 7 ? null : s.brightness]).sort((a, b) => (a[0] as number) - (b[0] as number));
        expect(ours, `palace ${p.branchName}`).toEqual(swapThaiDuong((ref.stars as [number, string | null][]).filter(([id]) => !LASO_BUGS.has(id))));
        expect([p.name.toLowerCase(), p.isBody, p.daiHan, p.tieuHan, p.tuan, p.triet]).toEqual([ref.name.toLowerCase(), ref.body, ref.daiHan, ref.tieuHan, ref.tuan, ref.triet]);
      });
    });
  }
});

// iztro (MIT) follows the Chinese Toàn Thư school; compare only stars both schools place the same way.
// Not compared: Hỏa Tinh / Linh Tinh (Vietnamese rule: opposite directions by âm-dương nam-nữ; Chinese: both forward)
// and everything outside the 6 cát / 6 sát / Lộc Mã set, where the star lists differ.
const SHARED: Record<string, string> = {
  TuVi: '紫微', ThienCo: '天机', ThaiDuong: '太阳', VuKhuc: '武曲', ThienDong: '天同', LiemTrinh: '廉贞', ThienPhu: '天府',
  ThaiAm: '太阴', ThamLang: '贪狼', CuMon: '巨门', ThienTuong: '天相', ThienLuong: '天梁', ThatSat: '七杀', PhaQuan: '破军',
  LocTon: '禄存', KinhDuong: '擎羊', DaLa: '陀罗', VanXuong: '文昌', VanKhuc: '文曲', TaPhu: '左辅', HuuBat: '右弼',
  ThienKhoi: '天魁', ThienViet: '天钺', DiaKhong: '地空', DiaKiep: '地劫', ThienMa: '天马',
};
const ZH_BRANCH = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const CUC_ZH: Record<string, number> = { '水二局': 2, '木三局': 3, '金四局': 4, '土五局': 5, '火六局': 6 };

function iztroChart(y: number, m: number, d: number, gio: number, male: boolean) {
  const z = astro.byLunar(`${y}-${m}-${d}`, gio - 1, male ? '男' : '女', false, true, 'zh-CN');
  const at: Record<string, number> = {}, hoa: Record<string, number> = {};
  for (const p of z.palaces) for (const s of [...p.majorStars, ...p.minorStars]) {
    at[s.name] = ZH_BRANCH.indexOf(p.earthlyBranch);
    if (s.mutagen) hoa[s.mutagen] = ZH_BRANCH.indexOf(p.earthlyBranch);
  }
  return {
    at, hoa, cuc: CUC_ZH[z.fiveElementsClass],
    menh: ZH_BRANCH.indexOf(z.palaces.find((p) => p.name === '命宫')!.earthlyBranch),
    than: ZH_BRANCH.indexOf(z.palaces.find((p) => p.isBodyPalace)!.earthlyBranch),
  };
}

describe('vs iztro (Toàn Thư) on the shared stars, Mệnh/Thân and Cục', () => {
  it('random charts 1930–2050', { timeout: 30_000 }, () => {
    fc.assert(fc.property(fc.integer({ min: 1930, max: 2050 }), fc.integer({ min: 1, max: 12 }), fc.integer({ min: 1, max: 29 }), fc.integer({ min: 1, max: 12 }), fc.boolean(), (y, m, d, gio, male) => {
      const r = tuvi(moment(y, m, d, gio, male ? 'male' : 'female'));
      const z = iztroChart(y, m, d, gio, male);
      const ours: Record<string, number> = {};
      for (const p of r.palaces) for (const s of [...p.majorStars, ...p.stars]) ours[s.key] = p.branch;
      const diff = Object.entries(SHARED).filter(([k, zh]) => ours[k] !== z.at[zh]).map(([k]) => k);
      expect(diff).toEqual([]);
      expect([r.menhPalace, r.thanPalace, r.cuc.number]).toEqual([z.menh, z.than, z.cuc]);
      // Default Tứ Hóa table ('vietnam') equals iztro's default for every stem.
      for (const [key, zh] of [['HoaLoc', '禄'], ['HoaQuyen', '权'], ['HoaKhoa', '科'], ['HoaKy', '忌']] as const) expect(ours[key], key).toBe(z.hoa[zh]);
    }), { numRuns: 300 });
  });
});

describe('options and invariants', () => {
  it('14 major stars, each exactly once', () => {
    fc.assert(fc.property(fc.integer({ min: 1900, max: 2100 }), fc.integer({ min: 1, max: 12 }), fc.integer({ min: 1, max: 29 }), fc.integer({ min: 1, max: 12 }), (y, m, d, gio) => {
      const r = tuvi(moment(y, m, d, gio, 'female'));
      const majors = r.palaces.flatMap((p) => p.majorStars.map((s) => s.key));
      return majors.length === 14 && new Set(majors).size === 14;
    }), { numRuns: 300 });
  });
  it('Tứ Hóa tables differ only for Canh and Nhâm', () => {
    const diff = TU_HOA.vietnam.map((row, i) => (row.join() === TU_HOA.thienLuong[i]!.join() ? null : i)).filter((i) => i !== null);
    expect(diff).toEqual([6, 8]);
  });
  it('unknown hour is refused with a dedicated error', () => {
    const m = normalizeBirth({ date: { kind: 'lunar', y: 2000, m: 1, d: 1, leap: false }, time: null, gender: 'male', place: HANOI });
    expect(() => tuvi(m)).toThrow(TuviNeedsHourError);
  });
  it('leap month: "split15" moves day 16+ to the next month', () => {
    // 2023 has leap month 2.
    const late = moment(2023, 2, 20, 1, 'male', true);
    expect(tuvi(late).lunar.monthUsed).toBe(2);
    expect(tuvi(late, { leapMonth: 'split15' }).lunar.monthUsed).toBe(3);
    expect(tuvi(moment(2023, 2, 10, 1, 'male', true), { leapMonth: 'split15' }).lunar.monthUsed).toBe(2);
  });
  it('annual view: age, Thái Tuế palace, lưu Tứ Hóa', () => {
    const r = tuvi(moment(1990, 5, 10, 5, 'male'), { forYear: 2026 });
    expect(r.annual).toMatchObject({ year: 2026, age: 37, thaiTuePalace: 6 }); // 2026 Bính Ngọ
    expect(r.annual!.canChi).toBe('Bính Ngọ');
    // Bính: Thiên Đồng hóa Lộc, Thiên Cơ hóa Quyền, Văn Xương hóa Khoa, Liêm Trinh hóa Kỵ.
    expect(r.annual!.tuHoa.map((h) => `${h.hoa} ${h.star}`)).toEqual(['Lộc Thiên đồng', 'Quyền Thiên cơ', 'Khoa Văn xương', 'Kỵ Liêm trinh']);
    for (const h of r.annual!.tuHoa) expect(r.palaces[h.palace]!.majorStars.concat(r.palaces[h.palace]!.stars).some((x) => x.name === h.star)).toBe(true);
    // Bính: Lộc Tồn Tỵ, Kình Dương Ngọ, Đà La Thìn; Ngọ year: Thiên Mã Thân; Thái Tuế Ngọ.
    expect(Object.fromEntries(r.annual!.stars.map((x) => [x.key, x.palace]))).toEqual({ LuuThaiTue: 6, LuuLocTon: 5, LuuKinhDuong: 6, LuuDaLa: 4, LuuThienMa: 8 });
    expect(r.palaces[r.annual!.daiHanPalace]!.daiHan).toBeLessThanOrEqual(37);
  });
  it('palace stems by Ngũ Hổ Độn (Canh year: Mậu Dần … Mậu Tý, Kỷ Sửu)', () => {
    const r = tuvi(moment(1990, 5, 10, 5, 'male')); // Canh Ngọ
    expect(r.palaces.map((p) => p.stem)).toEqual(['Mậu', 'Kỷ', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh']);
  });
});

describe('ngũ hành and âm dương', () => {
  const r = tuvi(moment(1998, 2, 23, 6, 'female'));
  it('each palace carries its branch element and yin-yang', () => {
    expect(r.palaces.map((p) => p.element)).toEqual(['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy']);
    expect(r.palaces.map((p) => p.yang)).toEqual([true, false, true, false, true, false, true, false, true, false, true, false]);
  });
  it('star elements are named', () => {
    expect(new Set(r.palaces.flatMap((p) => [...p.majorStars, ...p.stars].map((s) => s.element)))).toEqual(new Set(['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ']));
  });
  it('Bản mệnh vs palace relation follows the generating cycle', () => {
    // 1998 Mậu Dần: Bản mệnh Thành Đầu Thổ (Thổ). Thổ sinh Kim, Thổ khắc Thủy, Hỏa sinh Thổ, Mộc khắc Thổ.
    expect(r.banMenh.element).toBe('Thổ');
    expect(r.palaces[8]!.menhRelation).toBe('menh_sinh_cung');
    expect(r.palaces[0]!.menhRelation).toBe('menh_khac_cung');
    expect(r.palaces[6]!.menhRelation).toBe('cung_sinh_menh');
    expect(r.palaces[2]!.menhRelation).toBe('cung_khac_menh');
    expect(r.palaces[1]!.menhRelation).toBe('hoa');
  });
  it('âm dương thuận lý when the year and the Mệnh palace share polarity', () => {
    // Dần (yang) year; Mệnh in Tuất (yang) for this chart → thuận lý.
    expect(r.yearYang).toBe(true);
    expect(r.amDuongMenh).toBe(r.palaces[r.menhPalace]!.yang ? 'thuận lý' : 'nghịch lý');
  });
});

// tuvi.cohoc.net (Vietnamese school), 40 made-up births 1931–2020 incl. leap months, Canh/Nhâm years, giờ Tý and Tết:
// every star's palace, palace names, Thân, Tuần/Triệt, đại/tiểu hạn, Tràng Sinh ring, Cục, Bản mệnh, Mệnh/Thân chủ.
// Known differences, not compared: Văn Tinh in Nhâm years (cohoc Dậu, verse "Nhâm Dần"); brightness of Văn Xương/Văn Khúc
// at Mão/Thìn and Đà La at Tỵ (tables differ); brightness where only one side grades the star.
const nm = (s: string) => { const t = s.normalize('NFC').toLowerCase().trim().replace(/hỷ/g, 'hỉ').replace(/sỹ/g, 'sĩ').replace(/trường sinh/g, 'tràng sinh');
  return ({ 'tí': 'tý', 'tị': 'tỵ', 'quan phủ': 'quan phù', // spelling variants of the same names
    'giáng hạ thủy': 'giản hạ thủy', 'lộ bàn thổ': 'lộ bàng thổ', 'thành ðầu thổ': 'thành đầu thổ', 'xoa xuyến kim': 'thoa xuyến kim',
    'tòng bá mộc': 'tùng bách mộc', 'truyền trung thủy': 'tuyền trung thủy' } as Record<string, string>)[t] ?? t; };
const RING = ['tràng sinh', 'mộc dục', 'quan đới', 'lâm quan', 'đế vượng', 'suy', 'bệnh', 'tử', 'mộ', 'tuyệt', 'thai', 'dưỡng'];
const UNGRADED_DIFF = new Set(['văn xương', 'văn khúc', 'đà la']);

describe('vs tuvi.cohoc.net — every star placement and the main-star brightness', () => {
  for (const c of cohoc.cases) {
    const [y, mo, d] = c.solar as [number, number, number];
    it(`${d}/${mo}/${y} ${c.time[0]}:${String(c.time[1]).padStart(2, '0')} ${c.gender === 'male' ? 'nam' : 'nữ'}`, () => {
      const m = normalizeBirth({ date: { kind: 'solar', y, m: mo, d }, time: { h: c.time[0]!, mi: c.time[1]! }, gender: c.gender as 'male' | 'female', place: HANOI });
      const r = tuvi(m, { khoiViet: 'canhTan' });
      const nham = r.yearCanChi.startsWith('Nhâm');
      expect([r.lunar.day, r.lunar.month, nm(r.cuc.name), nm(r.banMenh.name), nm(r.menhChu), nm(r.thanChu)])
        .toEqual([c.lunar[0], c.lunar[1], nm(c.cuc), nm(c.banMenh), nm(c.menhChu), nm(c.thanChu)]);
      r.palaces.forEach((p, i) => {
        const ref = c.palaces[i]!, at = p.branchName;
        expect([nm(p.name), p.isBody, p.daiHan, nm(p.tieuHan)], at).toEqual([nm(ref.name), ref.body, ref.daiHan, nm(ref.tieuHan)]);
        // cohoc flags one palace of each Tuần/Triệt pair
        if (ref.tuan) expect(p.tuan, `${at} Tuần`).toBe(true);
        if (ref.triet) expect(p.triet, `${at} Triệt`).toBe(true);
        const all = [...p.majorStars, ...p.stars];
        const skip = (n: string) => RING.includes(n) || (nham && n === 'văn tinh');
        expect(nm(all.find((s) => RING.includes(nm(s.name)))!.name), `${at} Tràng Sinh`).toBe(nm(ref.ring));
        expect(all.map((s) => nm(s.name)).filter((n) => !skip(n)).sort(), at).toEqual(ref.stars.map(([n]) => nm(n as string)).filter((n) => !skip(n)).sort());
        for (const [n, b] of ref.stars as [string, string | null][]) {
          const o = all.find((s) => nm(s.name) === nm(n));
          if (o?.brightness && b && !UNGRADED_DIFF.has(nm(n))) expect(o.brightness, `${at} ${n}`).toBe(b);
        }
      });
    });
  }
});
