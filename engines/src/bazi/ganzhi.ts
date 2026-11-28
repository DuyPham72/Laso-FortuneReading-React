// Can chi (heavenly stems, earthly branches) and their classical tables. Shared by Bát Tự and Tử Vi.
export const STEMS = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] as const;
export const STEMS_HAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export const BRANCHES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'] as const;
export const BRANCHES_HAN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;
export const ELEMENTS = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'] as const; // generating order: Mộc → Hỏa → Thổ → Kim → Thủy
export type Element = (typeof ELEMENTS)[number];

export const stemElement = (s: number) => Math.floor(s / 2); // index into ELEMENTS
export const BRANCH_ELEMENT = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4] as const;
export const isYang = (stemOrBranch: number) => stemOrBranch % 2 === 0;

/** Tàng can (hidden stems), main qi first. Same table as lunar-javascript LunarUtil.ZHI_HIDE_GAN. */
export const HIDDEN_STEMS: readonly (readonly number[])[] = [
  [9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 6, 4], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0],
];

/** Index 0–59 in the sexagenary cycle (Giáp Tý = 0). */
export const cycleIndex = (stem: number, branch: number) => (((6 * stem - 5 * branch) % 60) + 60) % 60;
export const pillarFromIndex = (i: number) => ({ stem: ((i % 10) + 10) % 10, branch: ((i % 12) + 12) % 12 });

/** Nạp âm, one name per pair of the 60-cycle (Giáp Tý–Ất Sửu = Hải Trung Kim …). */
export const NAYIN = [
  'Hải Trung Kim', 'Lư Trung Hỏa', 'Đại Lâm Mộc', 'Lộ Bàng Thổ', 'Kiếm Phong Kim', 'Sơn Đầu Hỏa',
  'Giản Hạ Thủy', 'Thành Đầu Thổ', 'Bạch Lạp Kim', 'Dương Liễu Mộc', 'Tuyền Trung Thủy', 'Ốc Thượng Thổ',
  'Tích Lịch Hỏa', 'Tùng Bách Mộc', 'Trường Lưu Thủy', 'Sa Trung Kim', 'Sơn Hạ Hỏa', 'Bình Địa Mộc',
  'Bích Thượng Thổ', 'Kim Bạch Kim', 'Phú Đăng Hỏa', 'Thiên Hà Thủy', 'Đại Trạch Thổ', 'Thoa Xuyến Kim',
  'Tang Đố Mộc', 'Đại Khê Thủy', 'Sa Trung Thổ', 'Thiên Thượng Hỏa', 'Thạch Lựu Mộc', 'Đại Hải Thủy',
] as const;
export const NAYIN_HAN = [
  '海中金', '炉中火', '大林木', '路旁土', '剑锋金', '山头火', '涧下水', '城头土', '白蜡金', '杨柳木',
  '泉中水', '屋上土', '霹雳火', '松柏木', '长流水', '沙中金', '山下火', '平地木', '壁上土', '金箔金',
  '覆灯火', '天河水', '大驿土', '钗钏金', '桑柘木', '大溪水', '沙中土', '天上火', '石榴木', '大海水',
] as const;
/** Element of each nạp âm (Kim=3, Hỏa=1, Mộc=0, Thổ=2, Thủy=4). */
export const NAYIN_ELEMENT = [3, 1, 0, 2, 3, 1, 4, 2, 3, 0, 4, 2, 1, 0, 4, 3, 1, 0, 2, 3, 1, 4, 2, 3, 0, 4, 2, 1, 0, 4] as const;
export const nayinOf = (stem: number, branch: number) => Math.floor(cycleIndex(stem, branch) / 2);

/** Thập thần of `other` relative to day master `dm` (both stem indices). */
export const TEN_GODS = ['Tỷ Kiên', 'Kiếp Tài', 'Thực Thần', 'Thương Quan', 'Thiên Tài', 'Chính Tài', 'Thất Sát', 'Chính Quan', 'Thiên Ấn', 'Chính Ấn'] as const;
export const TEN_GODS_HAN = ['比肩', '劫财', '食神', '伤官', '偏财', '正财', '七杀', '正官', '偏印', '正印'] as const;
export function tenGod(dm: number, other: number): number {
  const rel = (stemElement(other) - stemElement(dm) + 5) % 5; // 0 same, 1 I generate, 2 I control, 3 controls me, 4 generates me
  return rel * 2 + (isYang(dm) === isYang(other) ? 0 : 1);
}
