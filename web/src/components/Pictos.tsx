// Pictographic line icons for the reading cards (24-unit box, one stroke weight, currentColor): the five phases of
// ngũ hành and the four Western elements, the twelve Tử Vi palaces, the roles of the Bát Tự ten gods, yin-yang.
// The matrix energies have their own tarot emblems in TarotIcon.tsx.
const P: Record<string, string> = {
  // ngũ hành and elements
  hoa: 'M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 0 2 1 3 2 3.5C11 9 11 6 12 3Z',
  thuy: 'M12 3.5C9 8 6.5 11 6.5 14.5a5.5 5.5 0 0 0 11 0C17.5 11 15 8 12 3.5Z',
  moc: 'M12 21v-7M12 14c-3.5 0-6-2.3-6-5.5S8.5 3 12 3s6 2.3 6 5.5S15.5 14 12 14ZM9 21h6',
  tho: 'M3 19l6-9 4 6 3-4 5 7Z',
  kim: 'M5 17h14l-2.5-6h-9ZM8.5 11l1-3.5h5l1 3.5',
  khi: 'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h6',
  amduong: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 3a4.5 4.5 0 0 0 0 9 4.5 4.5 0 0 1 0 9M12 7.2v.1M12 16.7v.1',
  // palaces
  menh: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 21a7.5 7.5 0 0 1 15 0',
  tai_bach: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9.5 9.5h5v5h-5Z',
  quan_loc: 'M4 8h16v11H4ZM9 8V5.5h6V8M4 13h16',
  phu_the: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z',
  tu_tuc: 'M8 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3.5 19a4.5 4.5 0 0 1 9 0M17 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM14 19a3 3 0 0 1 6 0',
  phu_mau: 'M7.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 20a4.5 4.5 0 0 1 9 0M16.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM12 20a4.5 4.5 0 0 1 9 0',
  huynh_de: 'M9 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM5 20a4 4 0 0 1 8 0M15 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM11 20a4 4 0 0 1 8 0',
  no_boc: 'M12 9a2.2 2.2 0 1 0 0-4.4A2.2 2.2 0 0 0 12 9ZM8.5 15a3.5 3.5 0 0 1 7 0M5.5 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM2.5 19a3 3 0 0 1 6 0M18.5 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM15.5 19a3 3 0 0 1 6 0',
  dien_trach: 'M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5h4v5',
  phuc_duc: 'M12 19c-4 0-7-2-8-5 3 0 5 1 8 5Zm0 0c4 0 7-2 8-5-3 0-5 1-8 5Zm0 0c-2-3-2-7 0-11 2 4 2 8 0 11Z',
  thien_di: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM15.5 8.5l-2 5-5 2 2-5Z',
  tat_ach: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 8v8M8 12h8',
  // roles
  crown: 'M4 17h16l1-9-5 4-4-6-4 6-5-4ZM4 20h16',
  book: 'M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4ZM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6Z',
  spark: 'M12 3l1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8Z',
  strong: 'M4 20h16M7 20v-5M12 20v-9M17 20V7',
  gentle: 'M4 20h16M7 20V9M12 20v-6M17 20v-3',
};

export const hasPicto = (name: string) => name in P;
export function Picto({ name, className }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d={P[name]} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
