// Classical Tử Bình tables: relations between the stems and branches of a chart, the twelve life stages
// (thập nhị trường sinh) and the void branches (không vong). Pairs that tyme4py / lunar-javascript also encode
// (ngũ hợp, lục hợp, lục xung, lục hại, trường sinh, không vong) are cross-checked in tools/checks.
import { STEMS, BRANCHES, ELEMENTS } from './ganzhi.js';

export const LIFE_STAGES = ['Trường sinh', 'Mộc dục', 'Quan đới', 'Lâm quan', 'Đế vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'] as const;
export const LIFE_STAGES_HAN = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养'] as const;
/** Branch where each stem's Trường sinh falls: Giáp Hợi, Ất Ngọ, Bính/Mậu Dần, Đinh/Kỷ Dậu, Canh Tỵ, Tân Tý, Nhâm Thân, Quý Mão. */
const CHANG_SHENG = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3] as const;
/** Life stage of `stem` on `branch`: yang stems count forward from Trường sinh, yin stems backward. */
export const lifeStage = (stem: number, branch: number) =>
  ((stem % 2 === 0 ? branch - CHANG_SHENG[stem]! : CHANG_SHENG[stem]! - branch) % 12 + 12) % 12;

/** The two void branches (không vong / tuần không) of a pillar's ten-day group (tuần). */
export const voidBranches = (stem: number, branch: number): [number, number] => {
  const first = ((branch - stem) % 12 + 12) % 12; // branch paired with Giáp in this tuần
  return [(first + 10) % 12, (first + 11) % 12];
};

export type PillarKey = 'year' | 'month' | 'day' | 'hour';
export const PILLAR_VI: Record<PillarKey, string> = { year: 'năm', month: 'tháng', day: 'ngày', hour: 'giờ' };
export interface Relation {
  kind: string;
  /** 'hợp' for combinations, 'xung' for clashes, punishments, harms and breaks. */
  tone: 'hợp' | 'xung';
  pillars: PillarKey[];
  text: string;
}

const pairKey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
// Lục hợp: branch sums ≡ 1 (mod 12); transformed element per pair (Ngọ–Mùi taken as Thổ, as tyme4py).
const LUC_HOP_EL: Record<string, number> = { '0-1': 2, '2-11': 0, '3-10': 1, '4-9': 3, '5-8': 4, '6-7': 2 };
const PHA = new Set(['0-9', '3-6', '1-4', '7-10', '2-11', '5-8']);
const HINH: Record<string, string> = { '2-5': 'vô ân', '5-8': 'vô ân', '2-8': 'vô ân', '1-10': 'trì thế', '7-10': 'trì thế', '1-7': 'trì thế', '0-3': 'vô lễ' };
const TU_HINH = new Set([4, 6, 9, 11]); // Thìn, Ngọ, Dậu, Hợi
const TAM_HOP: [number[], number][] = [[[8, 0, 4], 4], [[11, 3, 7], 0], [[2, 6, 10], 1], [[5, 9, 1], 3]]; // middle branch second
const TAM_HOI: [number[], number][] = [[[2, 3, 4], 0], [[5, 6, 7], 1], [[8, 9, 10], 3], [[11, 0, 1], 4]];
const NGU_HOP_EL = [2, 3, 4, 0, 1]; // Giáp–Kỷ Thổ, Ất–Canh Kim, Bính–Tân Thủy, Đinh–Nhâm Mộc, Mậu–Quý Hỏa

/** Every stem and branch relation among the pillars present. */
export function relations(pillars: Partial<Record<PillarKey, { stem: number; branch: number }>>): Relation[] {
  const keys = (['year', 'month', 'day', 'hour'] as PillarKey[]).filter((k) => pillars[k]);
  const out: Relation[] = [];
  const S = (k: PillarKey) => `${STEMS[pillars[k]!.stem]} (${PILLAR_VI[k]})`;
  const B = (k: PillarKey) => `${BRANCHES[pillars[k]!.branch]} (${PILLAR_VI[k]})`;
  for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
    const a = keys[i]!, b = keys[j]!, pa = pillars[a]!, pb = pillars[b]!;
    // stems
    const ds = Math.abs(pa.stem - pb.stem);
    if (ds === 5) out.push({ kind: 'Thiên can ngũ hợp', tone: 'hợp', pillars: [a, b], text: `${S(a)} hợp ${S(b)}, hóa ${ELEMENTS[NGU_HOP_EL[Math.min(pa.stem, pb.stem)]!]}` });
    if (ds === 6 && Math.min(pa.stem, pb.stem) <= 3) out.push({ kind: 'Thiên can tương xung', tone: 'xung', pillars: [a, b], text: `${S(a)} xung ${S(b)}` });
    // branches
    const x = pa.branch, y = pb.branch, k = pairKey(x, y);
    if ((x + y) % 12 === 1) out.push({ kind: 'Lục hợp', tone: 'hợp', pillars: [a, b], text: `${B(a)} hợp ${B(b)}, hóa ${ELEMENTS[LUC_HOP_EL[k]!]}` });
    if (Math.abs(x - y) === 6) out.push({ kind: 'Lục xung', tone: 'xung', pillars: [a, b], text: `${B(a)} xung ${B(b)}` });
    if (HINH[k]) out.push({ kind: 'Tương hình', tone: 'xung', pillars: [a, b], text: `${B(a)} hình ${B(b)} (${HINH[k]})` });
    if (x === y && TU_HINH.has(x)) out.push({ kind: 'Tự hình', tone: 'xung', pillars: [a, b], text: `${B(a)} và ${B(b)} tự hình` });
    if ((x + y) % 12 === 7) out.push({ kind: 'Lục hại', tone: 'xung', pillars: [a, b], text: `${B(a)} hại ${B(b)}` });
    if (PHA.has(k)) out.push({ kind: 'Tương phá', tone: 'xung', pillars: [a, b], text: `${B(a)} phá ${B(b)}` });
  }
  // three-branch groups: full sets; for tam hợp also a half set that includes the middle branch
  const at = (br: number) => keys.filter((k) => pillars[k]!.branch === br);
  for (const [group, el] of TAM_HOP) {
    const present = group.map(at);
    if (present.every((p) => p.length)) out.push({ kind: 'Tam hợp', tone: 'hợp', pillars: present.map((p) => p[0]!), text: `${group.map((g) => BRANCHES[g]).join(' – ')} hợp thành cục ${ELEMENTS[el]}` });
    else if (present[1]!.length && (present[0]!.length || present[2]!.length)) {
      const other = present[0]!.length ? 0 : 2;
      out.push({ kind: 'Bán hợp', tone: 'hợp', pillars: [present[other]![0]!, present[1]![0]!], text: `${BRANCHES[group[other]!]} – ${BRANCHES[group[1]!]} bán hợp ${ELEMENTS[el]}` });
    }
  }
  for (const [group, el] of TAM_HOI) {
    const present = group.map(at);
    if (present.every((p) => p.length)) out.push({ kind: 'Tam hội', tone: 'hợp', pillars: present.map((p) => p[0]!), text: `${group.map((g) => BRANCHES[g]).join(' – ')} hội phương ${ELEMENTS[el]}` });
  }
  if (new Set(keys.map((k) => pillars[k]!.branch).filter((b) => [2, 5, 8].includes(b))).size === 3)
    out.push({ kind: 'Tam hình', tone: 'xung', pillars: keys.filter((k) => [2, 5, 8].includes(pillars[k]!.branch)), text: 'Dần – Tỵ – Thân đủ bộ tam hình (vô ân)' });
  if (new Set(keys.map((k) => pillars[k]!.branch).filter((b) => [1, 7, 10].includes(b))).size === 3)
    out.push({ kind: 'Tam hình', tone: 'xung', pillars: keys.filter((k) => [1, 7, 10].includes(pillars[k]!.branch)), text: 'Sửu – Tuất – Mùi đủ bộ tam hình (trì thế)' });
  return out;
}
