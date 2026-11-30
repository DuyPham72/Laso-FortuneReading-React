// The 22 matrix energies as tarot emblems: each drawn from the defining object of its Rider–Waite card (Waite,
// The Pictorial Key to the Tarot, 1910), set in a card frame with its numeral (matrix order: 8 Justice, 11 Strength,
// 22 the Fool, numbered 0). One stroke weight, currentColor, like the other reading icons in Pictos.tsx.
const EMBLEM: Record<number, string> = {
  1: 'M12 4c-1.26 -1.8 -3.6 -1.8 -3.6 0s2.34 1.8 3.6 0c1.26 -1.8 3.6 -1.8 3.6 0s-2.34 1.8 -3.6 0ZM12 7.8v7M10.6 7.8h2.8M12 14.8h0M3.5 16h17M5.5 16v5M18.5 16v5M6 12.2h3l-.5 2.2a1 1 0 0 1-2 0ZM7.5 15.4V16M15.4 14.2a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z', // Nhà Ảo Thuật: dấu ∞ trên đầu, đũa phép giơ cao, bàn bày đồ nghề
  2: 'M4.5 5v16M19.5 5v16M3 5h3M18 5h3M3 21h3M18 21h3M10.4 7a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM9.2 5.6a1.7 1.7 0 0 0 0 2.8M14.8 5.6a1.7 1.7 0 0 1 0 2.8M9.5 12.5h5v7h-5ZM9.5 12.5a1 1 0 0 1 0-1.6h5a1 1 0 0 1 0 1.6M11 15h2M11 17h2', // Nữ Tư Tế: hai cột đền, vương miện ba trăng, cuộn sách
  3: 'M5.42 5.96h.01M7.32 4.16h.01M10.31 3.13h.01M13.69 3.13h.01M16.68 4.16h.01M18.58 5.96h.01M12 21s-6-3-6-8.5V9.5h12v3c0 5.5-6 8.5-6 8.5ZM10.2 12.3a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0ZM12 14.1v3.4M10.6 16h2.8', // Nữ Hoàng: vương miện sao trên khiên ký hiệu Kim tinh
  4: 'M12 3.5c-1.8 0-2.8 1.5-2.8 3 0 1.7 1.4 3 2.8 4 1.4-1 2.8-2.3 2.8-4 0-1.5-1-3-2.8-3ZM7.5 11.5h9M12 11.5V21M9.5 21h5M6.5 6.5a2.6 2.6 0 1 0-1.3 4.6 1.4 1.4 0 0 0 .5-2.7M17.5 6.5a2.6 2.6 0 1 1 1.3 4.6 1.4 1.4 0 0 1-.5-2.7', // Hoàng Đế: sừng cừu trên ngai, quyền trượng ankh
  5: 'M9 9.5h6l-.6-5a2.4 2.4 0 0 0-4.8 0ZM9.3 6.2h5.4M9.1 8h5.8M12 2.1v-.6M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM7.4 17.6 18 11.5M16.5 12.4l.9 1.6M14.6 13.5l.9 1.6M16 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0ZM16.6 17.6 6 11.5M7.5 12.4l-.9 1.6M9.4 13.5l-.9 1.6', // Giáo Hoàng: hai chìa khoá bắt chéo dưới mũ ba tầng
  6: 'M10.4 4.5a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM12 7c-2.5-2.5-6.5-2.5-8.5 0 2.5 0 4.5.8 6 2.5M12 7c2.5-2.5 6.5-2.5 8.5 0-2.5 0-4.5.8-6 2.5M4.9 13a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM4 21l.8-5h3.4l.8 5M15.9 13a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM15 21l.8-5h3.4l.8 5M10.5 17.5h3', // Người Yêu: đôi cánh thiên thần trên hai người
  7: 'M4 7c4-2 12-2 16 0M6 6.6V13M18 6.6V13M9 5h.01M12 4.6h.01M15 5h.01M4 13h16l-1.5 4.5h-13ZM6.2 19.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0ZM14.2 19.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0ZM12 8.4L12.42 9.58L13.6 10L12.42 10.42L12 11.6L11.58 10.42L10.4 10L11.58 9.58Z', // Cỗ Xe: mái che đầy sao, thân xe, hai bánh
  8: 'M12 2.5l1 2V16h-2V4.5ZM8.5 16h7M12 16v4M10.5 21h3M4.5 7.5h15M4.5 7.5l-2 5M4.5 7.5l2 5M19.5 7.5l-2 5M19.5 7.5l2 5M2.5 12.5a2 2 0 0 0 4 0M17.5 12.5a2 2 0 0 0 4 0', // Công Lý: thanh gươm dựng đứng làm trục cán cân
  9: 'M10 3v2.5M7.5 5.5h5l-.8 1.5H8.3ZM7.5 7h5v8.5h-5ZM7.5 15.5h5l-.8 1.5H8.3ZM10 8.6L11.5 11.2L8.5 11.2ZM10 13.8L11.5 11.2L8.5 11.2ZM18 3.5v17.5M18 3.5c-1.5 0-2.2 1-2.2 2', // Ẩn Sĩ: đèn lồng chứa ngôi sao sáu cánh, gậy
  10: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0ZM5.8 12a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0ZM10.2 12a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0ZM13.66 12.69L17.73 14.37M12.69 13.66L14.37 17.73M11.31 13.66L9.63 17.73M10.34 12.69L6.27 14.37M10.34 11.31L6.27 9.63M11.31 10.34L9.63 6.27M12.69 10.34L14.37 6.27M13.66 11.31L17.73 9.63M19.6 12h.01M12 19.6h.01M4.4 12h.01M12 4.4h.01', // Bánh Xe Số Phận: bánh xe tám nan, bốn chữ trên vành
  11: 'M12 3.6c-1.12 -1.5 -3.2 -1.5 -3.2 0s2.08 1.5 3.2 0c1.12 -1.5 3.2 -1.5 3.2 0s-2.08 1.5 -3.2 0ZM18.8 14.5A1.5 1.5 0 0 1 17.89 17.9A1.5 1.5 0 0 1 15.4 20.39A1.5 1.5 0 0 1 12 21.3A1.5 1.5 0 0 1 8.6 20.39A1.5 1.5 0 0 1 6.11 17.9A1.5 1.5 0 0 1 5.2 14.5A1.5 1.5 0 0 1 6.11 11.1A1.5 1.5 0 0 1 8.6 8.61A1.5 1.5 0 0 1 12 7.7A1.5 1.5 0 0 1 15.4 8.61A1.5 1.5 0 0 1 17.89 11.1A1.5 1.5 0 0 1 18.8 14.5ZM8.2 14.5a3.8 3.8 0 1 0 7.6 0a3.8 3.8 0 1 0 -7.6 0ZM10.6 13.4h.01M13.4 13.4h.01M11.2 15.6h1.6L12 16.6Z', // Sức Mạnh: đầu sư tử dưới dấu ∞
  12: 'M3.5 3h17M7 3v2M17 3v2M12 3v3M12 6v7.5M12 9.5h3.5L12 12M10.2 18a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0ZM12 13.5v2.7M12 14l-2.5 1.5M12 14l2.5 1.5M14.9 19.35L16.17 19.94M12.75 21.11L13.08 22.47M10.04 20.53L9.18 21.63M8.8 18.04L7.4 18.06M9.97 15.52L9.09 14.44M12.67 14.87L12.97 13.5M14.87 16.58L16.12 15.95', // Người Bị Treo: treo ngược trên cây chữ T, chân bắt chéo, vầng sáng
  13: 'M5 2.5V21.5M5 3.5h14l-2.5 5 2.5 5H5M9.5 6.5a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0ZM11.4 7.88a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0ZM10.68 10.12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0ZM8.32 10.12a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0ZM7.6 7.88a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0ZM10.1 8.5a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0ZM3 21.5h18M13 21.5a3 3 0 0 1 6 0M16 16.5v1.2M12.8 18l.8.8M19.2 18l-.8.8', // Chuyển Hoá: lá cờ đen thêu bông hồng trắng, mặt trời mọc
  14: 'M3 4h5l-.6 3a1.9 1.9 0 0 1-3.8 0ZM5.5 9v2.2M4.2 11.2h2.6M16 12.5h5l-.6 3a1.9 1.9 0 0 1-3.8 0ZM18.5 17.5v2.2M17.2 19.7h2.6M8.2 5.2c2.5.3 2.3 2.6 4.3 3.3s2.6 1.7 4 3.6M2.5 20c1.3-.8 2.7-.8 4 0s2.7.8 4 0', // Tiết Độ: nước chảy giữa hai chiếc cốc, một chân trong hồ
  15: 'M7 12C4.5 9.5 4.5 5.5 7 3c-.6 3 .5 5.5 3 6.5M17 12c2.5-2.5 2.5-6.5 0-9 .6 3-.5 5.5-3 6.5M12 11.6L11.29 9.57L9.15 9.53L10.86 8.23L10.24 6.17L12 7.4L13.76 6.17L13.14 8.23L14.85 9.53L12.71 9.57ZM4 17.5h3.5a1.5 1.5 0 0 1 0 3H4a1.5 1.5 0 0 1 0-3ZM10.25 17.5h3.5a1.5 1.5 0 0 1 0 3h-3.5a1.5 1.5 0 0 1 0-3ZM16.5 17.5H20a1.5 1.5 0 0 1 0 3h-3.5a1.5 1.5 0 0 1 0-3Z', // Cám Dỗ: cặp sừng, ngôi sao ngược, sợi xích
  16: 'M8 21.5V9h8v12.5M6 21.5h12M8 9V7h1.6v2M11.2 9V7h1.6v2M14.4 9V7H16v2M11 13h2v2.5h-2ZM4.5 2 7 5.8H5l2.5 4M15.5 5l.6-2.2 1.2 1.4 1-1.8.9 1.8 1.2-1.3-.3 2.4Z', // Toà Tháp: sét đánh vào tháp, vương miện văng ra
  17: 'M12 3L12.92 7.28L16.6 4.9L14.22 8.58L18.5 9.5L14.22 10.42L16.6 14.1L12.92 11.72L12 16L11.08 11.72L7.4 14.1L9.78 10.42L5.5 9.5L9.78 8.58L7.4 4.9L11.08 7.28ZM3.07 7.11h.01M7.25 3.44h.01M16.75 3.44h.01M20.93 7.11h.01M20.93 11.89h.01M3.07 11.89h.01M3 20c1.5-.9 3-.9 4.5 0s3 .9 4.5 0 3-.9 4.5 0 3 .9 4.5 0', // Ngôi Sao: ngôi sao tám cánh lớn giữa bảy sao nhỏ
  18: 'M14 2.8a4.6 4.6 0 1 0 0 8.4 3.6 3.6 0 0 1 0-8.4ZM3 21.5V13h3.2v8.5M17.8 21.5V13H21v8.5M3 13l1.6-1.5L6.2 13M17.8 13l1.6-1.5L21 13M12 21.5c-1.4-1.5 1.4-2.6 0-4.2s.8-2.5 0-3.6M8.5 13h.01M15.5 13h.01M9.5 15.5h.01M14.5 15.5h.01', // Mặt Trăng: vầng trăng giữa hai ngọn tháp, con đường uốn lượn
  19: 'M8.4 9a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0ZM17 9L20 9M16.62 10.91L18.01 11.49M15.54 12.54L17.66 14.66M13.91 13.62L14.49 15.01M12 14L12 17M10.09 13.62L9.51 15.01M8.46 12.54L6.34 14.66M7.38 10.91L5.99 11.49M7 9L4 9M7.38 7.09L5.99 6.51M8.46 5.46L6.34 3.34M10.09 4.38L9.51 2.99M12 4L12 1M13.91 4.38L14.49 2.99M15.54 5.46L17.66 3.34M16.62 7.09L18.01 6.51M3 21.5h18M3 18.5h18M5 16a1 1 0 1 0 2 0a1 1 0 1 0 -2 0ZM6 17v1.5M17 16a1 1 0 1 0 2 0a1 1 0 1 0 -2 0ZM18 17v1.5', // Mặt Trời: mặt trời tia dài ngắn xen kẽ, hoa hướng dương
  20: 'M3 4l10.5 3.8M13.5 7.8 18 3.5v8.5ZM6 5.1V11h5V6.9M8.5 7.4v2.8M7.3 8.8h2.4M10.5 14.3a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0ZM12 15.8v2.7M9.5 14l2.5 2.5 2.5-2.5M5.5 18.5h13l-1.5 3h-10Z', // Phán Xét: kèn thiên thần treo cờ chữ thập, người trỗi dậy
  21: 'M12 5c2.8 0 5 3.1 5 7s-2.2 7-5 7-5-3.1-5-7 2.2-7 5-7ZM7.6 8.5 5.8 7.6M7 12H5M7.6 15.5l-1.8.9M16.4 8.5l1.8-.9M17 12h2M16.4 15.5l1.8.9M12 3.4c-0.7 -1 -2 -1 -2 0s1.3 1 2 0c0.7 -1 2 -1 2 0s-1.3 1 -2 0ZM12 20.6c-0.7 -1 -2 -1 -2 0s1.3 1 2 0c0.7 -1 2 -1 2 0s-1.3 1 -2 0ZM1.9 3a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0ZM19.9 3a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0ZM1.9 21a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0ZM19.9 21a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0Z', // Thế Giới: vòng nguyệt quế buộc ruy băng ∞, bốn linh vật ở bốn góc
  22: 'M6.2 7a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0ZM8 8.8v5.7M8 14.5 6.5 20.5M8 14.5l3 2.5 1.8-.3M8 10.5 5 13M8 10.5l2.5 1.5M5.5 12.6 15 4.8M14.7 3.9a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM2.5 20.5h6.5l1.5 2.5M12.38 10.9a0.83 0.83 0 1 0 1.65 0a0.83 0.83 0 1 0 -1.65 0ZM13.42 11.66a0.83 0.83 0 1 0 1.65 0a0.83 0.83 0 1 0 -1.65 0ZM13.02 12.89a0.83 0.83 0 1 0 1.65 0a0.83 0.83 0 1 0 -1.65 0ZM11.73 12.89a0.83 0.83 0 1 0 1.65 0a0.83 0.83 0 1 0 -1.65 0ZM11.33 11.66a0.83 0.83 0 1 0 1.65 0a0.83 0.83 0 1 0 -1.65 0ZM12.71 12a0.5 0.5 0 1 0 0.99 0a0.5 0.5 0 1 0 -0.99 0Z', // Kẻ Khờ: bước ra mép vực, tay nải trên vai, bông hồng trắng
};
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', '0'];

/** A tarot card: frame, numeral, emblem. `framed={false}` draws the emblem alone (the badge beside a heading). */
export function TarotIcon({ energy, framed = true, className }: { energy: number; framed?: boolean; className?: string }) {
  const d = EMBLEM[energy] ?? '';
  if (!framed) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d={d} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 48" className={className} aria-hidden="true">
      <rect x="1" y="1" width="30" height="46" rx="3" fill="none" stroke="currentColor" strokeWidth={1} />
      <rect x="3.5" y="3.5" width="25" height="41" rx="1.5" fill="none" stroke="currentColor" strokeWidth={0.5} />
      <text x="16" y="10.5" textAnchor="middle" fontSize="5" fill="currentColor" letterSpacing="0.4">{ROMAN[energy]}</text>
      <path d="M7 13h18M7 39.5h18" stroke="currentColor" strokeWidth={0.5} />
      <g transform="translate(5 15) scale(0.9167)">
        <path d={d} fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
