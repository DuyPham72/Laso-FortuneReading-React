import type { SystemId } from '@laso/readings/vocab';

/** One colour per system, used for rings, tab dots and reading markers alike. */
export const SYSTEM_META: Record<SystemId, { label: string; color: string }> = {
  western: { label: 'Bản đồ sao', color: 'var(--sys-western)' },
  tuvi: { label: 'Tử Vi', color: 'var(--sys-tuvi)' },
  bazi: { label: 'Bát Tự', color: 'var(--sys-bazi)' },
  numerology: { label: 'Thần số học', color: 'var(--sys-numerology)' },
  matrix: { label: 'Ma Trận Định Mệnh', color: 'var(--sys-matrix)' },
};
/** Order of the drum rings, outermost first. */
export const RING_ORDER: SystemId[] = ['western', 'tuvi', 'bazi', 'numerology', 'matrix'];

export type TabId = 'tong-hop' | SystemId;
export const TABS: { id: TabId; label: string }[] = [
  { id: 'tong-hop', label: 'Tổng hợp' },
  { id: 'western', label: 'Bản đồ sao' },
  { id: 'tuvi', label: 'Tử Vi' },
  { id: 'bazi', label: 'Bát Tự' },
  { id: 'numerology', label: 'Thần số học' },
  { id: 'matrix', label: 'Ma Trận Định Mệnh' },
];

export const fmtDeg = (lon: number) => {
  const d = lon % 30, deg = Math.floor(d), min = Math.floor((d - deg) * 60);
  return `${deg}°${String(min).padStart(2, '0')}′`;
};
