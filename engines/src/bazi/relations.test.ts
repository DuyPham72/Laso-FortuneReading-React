import { describe, expect, it } from 'vitest';
import { LIFE_STAGES, lifeStage, voidBranches, relations } from './relations.js';
import { BRANCHES } from './ganzhi.js';

const stage = (stem: number, branch: number) => LIFE_STAGES[lifeStage(stem, branch)];

describe('thập nhị trường sinh', () => {
  it('yang stems count forward, yin stems backward', () => {
    expect(stage(0, 11)).toBe('Trường sinh'); // Giáp at Hợi
    expect(stage(0, 3)).toBe('Đế vượng'); // Giáp at Mão
    expect(stage(0, 6)).toBe('Tử'); // Giáp at Ngọ
    expect(stage(1, 6)).toBe('Trường sinh'); // Ất at Ngọ
    expect(stage(1, 2)).toBe('Đế vượng'); // Ất at Dần
    expect(stage(6, 5)).toBe('Trường sinh'); // Canh at Tỵ
    expect(stage(9, 3)).toBe('Trường sinh'); // Quý at Mão
  });
});

describe('không vong', () => {
  it('the two branches left over in the tuần', () => {
    expect(voidBranches(0, 0).map((b) => BRANCHES[b])).toEqual(['Tuất', 'Hợi']); // Giáp Tý tuần
    expect(voidBranches(0, 6).map((b) => BRANCHES[b])).toEqual(['Thìn', 'Tỵ']); // Giáp Ngọ tuần
    expect(voidBranches(1, 1).map((b) => BRANCHES[b])).toEqual(['Tuất', 'Hợi']); // Ất Sửu, Giáp Tý tuần
    expect(voidBranches(9, 11).map((b) => BRANCHES[b])).toEqual(['Tý', 'Sửu']); // Quý Hợi, Giáp Dần tuần
  });
});

describe('relations', () => {
  // Giáp Thân · Bính Tý · Mậu Thìn · Kỷ Mùi
  const r = relations({ year: { stem: 0, branch: 8 }, month: { stem: 2, branch: 0 }, day: { stem: 4, branch: 4 }, hour: { stem: 5, branch: 7 } });
  const kinds = r.map((x) => `${x.kind}: ${x.pillars.join('+')}`);
  it('finds each relation once, with the pillars involved', () => {
    expect(kinds).toContain('Thiên can ngũ hợp: year+hour'); // Giáp–Kỷ hóa Thổ
    expect(kinds).toContain('Lục hại: month+hour'); // Tý–Mùi
    expect(kinds).toContain('Tam hợp: year+month+day'); // Thân Tý Thìn
    expect(r.find((x) => x.kind === 'Thiên can ngũ hợp')!.text).toContain('hóa Thổ');
    expect(r.find((x) => x.kind === 'Tam hợp')!.text).toContain('Thủy');
    expect(kinds.some((k) => k.startsWith('Bán hợp'))).toBe(false); // the full set supersedes the half set
  });
  it('lục hợp, hại, phá, hình, tự hình, bán hợp, tam hội', () => {
    const k = (p: [number, number][]) => relations(Object.fromEntries(p.map(([s, b], i) => [['year', 'month', 'day', 'hour'][i], { stem: s, branch: b }]))).map((x) => x.kind);
    expect(k([[0, 0], [6, 6]])).toEqual(expect.arrayContaining(['Thiên can tương xung', 'Lục xung'])); // Giáp Tý – Canh Ngọ
    expect(k([[0, 0], [1, 1]])).toContain('Lục hợp'); // Tý–Sửu
    expect(k([[0, 0], [1, 7]])).toContain('Lục hại'); // Tý–Mùi
    expect(k([[0, 0], [1, 9]])).toContain('Tương phá'); // Tý–Dậu
    expect(k([[0, 0], [1, 3]])).toContain('Tương hình'); // Tý–Mão
    expect(k([[0, 6], [2, 6]])).toContain('Tự hình'); // Ngọ–Ngọ
    expect(k([[0, 0], [1, 4]])).toContain('Bán hợp'); // Tý–Thìn (with the middle Tý)
    expect(k([[0, 8], [1, 4]])).not.toContain('Bán hợp'); // Thân–Thìn lacks the middle branch
    expect(k([[0, 2], [1, 3], [2, 4]])).toContain('Tam hội'); // Dần Mão Thìn
    expect(k([[0, 2], [1, 5], [2, 8]])).toContain('Tam hình'); // Dần Tỵ Thân
  });
});
