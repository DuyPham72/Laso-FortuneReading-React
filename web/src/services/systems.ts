import type { SystemId } from '@laso/readings/vocab';
import { t } from './i18n';

/** One colour per system, used for rings, tab dots and reading markers alike. */
export const SYSTEM_META: Record<SystemId, { label: string; color: string }> = {
  western: { label: t('Bản đồ sao', 'Natal Chart'), color: 'var(--sys-western)' },
  tuvi: { label: t('Tử Vi', 'Purple Star'), color: 'var(--sys-tuvi)' },
  bazi: { label: t('Bát Tự', 'BaZi'), color: 'var(--sys-bazi)' },
  numerology: { label: t('Thần số học', 'Numerology'), color: 'var(--sys-numerology)' },
  matrix: { label: t('Ma Trận Định Mệnh', 'Destiny Matrix'), color: 'var(--sys-matrix)' },
};
/** One line on what each system is, for newcomers (form and the head of each tab). */
export const SYSTEM_ABOUT: Record<TabIdBase, string> = {
  'tong-hop': t('Đặt năm hệ thống cạnh nhau để xem chỗ nào chúng nói giống nhau về bạn.', 'The five systems side by side, to see where they say the same about you.'),
  tuvi: t('Lá số truyền thống Việt Nam: 12 cung cho các mặt cuộc sống, an sao theo ngày giờ sinh âm lịch.', 'Tử Vi, the Vietnamese Purple Star chart: 12 palaces for the areas of life, stars placed by the lunar birth date and hour.'),
  western: t('Chiêm tinh phương Tây: vị trí Mặt Trời, Mặt Trăng và các hành tinh trên 12 cung hoàng đạo lúc bạn sinh.', 'Western astrology: where the Sun, the Moon and the planets stood in the twelve signs when you were born.'),
  numerology: t('Đổi ngày sinh và họ tên thành các con số từ 1 đến 9 theo hệ Pythagoras, mỗi số một nét tính cách.', 'Pythagorean numerology: your birth date and full name as numbers from 1 to 9, each one a trait.'),
  matrix: t('Phương pháp hiện đại xếp các con số từ ngày sinh lên một hình bát giác; mỗi số ứng với một lá Tarot.', 'A modern method that sets the numbers of your birth date on an octagon; each number is a major Tarot card.'),
  bazi: t('Tứ Trụ: viết năm, tháng, ngày, giờ sinh thành tám chữ can chi và đọc qua ngũ hành.', 'BaZi, the Four Pillars: your birth year, month, day and hour as eight stem-and-branch characters, read through the five elements.'),
};
type TabIdBase = 'tong-hop' | SystemId;
/** Order of the drum rings, outermost first. */
export const RING_ORDER: SystemId[] = ['tuvi', 'western', 'numerology', 'matrix', 'bazi']; // same order as the tabs

export type TabId = 'tong-hop' | SystemId;
export const TABS: { id: TabId; label: string }[] = [
  { id: 'tong-hop', label: t('Tổng hợp', 'Overview') },
  { id: 'tuvi', label: t('Tử Vi', 'Purple Star') },
  { id: 'western', label: t('Bản đồ sao', 'Natal Chart') },
  { id: 'numerology', label: t('Thần số học', 'Numerology') },
  { id: 'matrix', label: t('Ma Trận Định Mệnh', 'Destiny Matrix') },
  { id: 'bazi', label: t('Bát Tự', 'BaZi') },
];

export const fmtDeg = (lon: number) => {
  const d = lon % 30, deg = Math.floor(d), min = Math.floor((d - deg) * 60);
  return `${deg}°${String(min).padStart(2, '0')}′`;
};
