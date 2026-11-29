import type { SystemId } from '@laso/readings/vocab';

/** One colour per system, used for rings, tab dots and reading markers alike. */
export const SYSTEM_META: Record<SystemId, { label: string; color: string }> = {
  western: { label: 'Bản đồ sao', color: 'var(--sys-western)' },
  tuvi: { label: 'Tử Vi', color: 'var(--sys-tuvi)' },
  bazi: { label: 'Bát Tự', color: 'var(--sys-bazi)' },
  numerology: { label: 'Thần số học', color: 'var(--sys-numerology)' },
  matrix: { label: 'Ma Trận Định Mệnh', color: 'var(--sys-matrix)' },
};
/** One line on what each system is, for newcomers (form and the head of each tab). */
export const SYSTEM_ABOUT: Record<TabIdBase, string> = {
  'tong-hop': 'Đặt năm hệ thống cạnh nhau để xem chỗ nào chúng nói giống nhau về bạn.',
  tuvi: 'Lá số truyền thống Việt Nam: chia đời người thành 12 cung (bản thân, tiền bạc, công việc…) và an sao theo ngày giờ sinh âm lịch.',
  western: 'Chiêm tinh phương Tây: vị trí Mặt Trời, Mặt Trăng và các hành tinh trên 12 cung hoàng đạo lúc bạn sinh.',
  numerology: 'Đổi ngày sinh và họ tên thành các con số từ 1 đến 9 theo hệ Pythagoras, mỗi số một nét tính cách.',
  matrix: 'Phương pháp hiện đại xếp các con số từ ngày sinh lên một hình bát giác; mỗi số ứng với một lá Tarot.',
  bazi: 'Tứ Trụ: viết năm, tháng, ngày, giờ sinh thành tám chữ can chi và đọc qua ngũ hành.',
};
type TabIdBase = 'tong-hop' | SystemId;
/** Order of the drum rings, outermost first. */
export const RING_ORDER: SystemId[] = ['tuvi', 'western', 'numerology', 'matrix', 'bazi']; // same order as the tabs

export type TabId = 'tong-hop' | SystemId;
export const TABS: { id: TabId; label: string }[] = [
  { id: 'tong-hop', label: 'Tổng hợp' },
  { id: 'tuvi', label: 'Tử Vi' },
  { id: 'western', label: 'Bản đồ sao' },
  { id: 'numerology', label: 'Thần số học' },
  { id: 'matrix', label: 'Ma Trận Định Mệnh' },
  { id: 'bazi', label: 'Bát Tự' },
];

export const fmtDeg = (lon: number) => {
  const d = lon % 30, deg = Math.floor(d), min = Math.floor((d - deg) * 60);
  return `${deg}°${String(min).padStart(2, '0')}′`;
};
