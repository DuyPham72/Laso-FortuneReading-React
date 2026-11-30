// A symbol for each reading, drawn as a small badge beside its heading and as a large faint mark behind the card,
// so a long list of readings reads as distinct things at a glance: the number for numerology, a tarot card
// emblem for the matrix energies, planet and sign glyphs for the Western chart, pictographic icons (the five phases, the
// palaces, the roles of the ten gods) for Tử Vi and Bát Tự, the NurtuRealm drum mark where nothing fits.
export type ReadingMark =
  | { kind: 'num' | 'glyph'; badge: string; mark: string }
  | { kind: 'icon'; badge: string; mark: string } // Picto names
  | { kind: 'tarot'; energy: number }
  | { kind: 'arrow'; digits: number[]; empty: boolean } // a line across the 3×3 chart, where it really runs
  | { kind: 'logo' };

const T = '︎'; // text presentation: phones would otherwise draw ♀ ♈ as emoji
const PLANET: Record<string, string> = { sun: '☉', moon: '☽', mercury: '☿', venus: `♀${T}`, mars: `♂${T}`, jupiter: '♃', saturn: '♄', uranus: '♅', neptune: '♆', pluto: '♇' };
const ASPECT: Record<string, string> = { conjunction: '☌', opposition: '☍', trine: '△', square: '□', sextile: '⚹' };
const SIGN: Record<string, string> = {
  aries: '♈', taurus: '♉', gemini: '♊', cancer: '♋', leo: '♌', virgo: '♍', libra: '♎', scorpio: '♏', sagittarius: '♐', capricorn: '♑', aquarius: '♒', pisces: '♓',
};
const W_ELEMENT: Record<string, string> = { fire: 'hoa', earth: 'tho', air: 'khi', water: 'thuy' };
/** Element (phase) of each of the 14 main Tử Vi stars. */
const STAR_PHASE: Record<string, string> = {
  tu_vi: 'tho', liem_trinh: 'hoa', thien_dong: 'thuy', vu_khuc: 'kim', thai_duong: 'hoa', thien_co: 'moc', thien_phu: 'tho',
  thai_am: 'thuy', tham_lang: 'thuy', cu_mon: 'thuy', thien_tuong: 'thuy', thien_luong: 'moc', that_sat: 'kim', pha_quan: 'thuy',
};
const STEM_PHASE: Record<string, string> = { giap: 'moc', at: 'moc', binh: 'hoa', dinh: 'hoa', mau: 'tho', ky: 'tho', canh: 'kim', tan: 'kim', nham: 'thuy', quy: 'thuy' };
const TEN_GOD: Record<string, string> = {
  ty_kien: 'huynh_de', kiep_tai: 'huynh_de', thuc_than: 'spark', thuong_quan: 'spark', thien_tai: 'tai_bach', chinh_tai: 'tai_bach',
  that_sat: 'crown', chinh_quan: 'crown', thien_an: 'book', chinh_an: 'book',
};
const LOGO: ReadingMark = { kind: 'logo' };
const icon = (badge?: string, mark?: string): ReadingMark => (badge ? { kind: 'icon', badge, mark: mark ?? badge } : LOGO);

export function readingMark(key: string): ReadingMark {
  const p = key.split('.');
  switch (p[0]) {
    case 'numerology': {
      if (p[1] === 'arrow') return { kind: 'arrow', digits: (p[3] ?? '').split('-').map(Number), empty: p[2] === 'empty' };
      if (p[1] === 'grid') { const d = p[2]!, c = Number(p[3]); return { kind: 'num', badge: d, mark: d.repeat(c) }; }
      const v = p[2];
      return v && /^\d+$/.test(v) ? { kind: 'num', badge: v, mark: v } : LOGO;
    }
    case 'matrix': { const v = Number(p[2]); return v >= 1 && v <= 22 ? { kind: 'tarot', energy: v } : LOGO; }
    case 'western':
      if (p[1] === 'planet') { const g = PLANET[p[2]!], s = SIGN[p[3]!]; return g && s ? { kind: 'glyph', badge: g, mark: `${s}${T}` } : LOGO; }
      if (p[1] === 'asc') { const s = SIGN[p[2]!]; return s ? { kind: 'glyph', badge: 'AC', mark: `${s}${T}` } : LOGO; }
      if (p[1] === 'element') return icon(W_ELEMENT[p[3]!]);
      if (p[1] === 'outer') { const g = PLANET[p[2]!], s = SIGN[p[3]!]; return g && s ? { kind: 'glyph', badge: g, mark: `${s}${T}` } : LOGO; }
      if (p[1] === 'node') { const s = SIGN[p[2]!]; return s ? { kind: 'glyph', badge: '☊', mark: `${s}${T}` } : LOGO; }
      if (p[1] === 'lilith') { const s = SIGN[p[2]!]; return s ? { kind: 'glyph', badge: '⚸', mark: `${s}${T}` } : LOGO; }
      if (p[1] === 'mc') { const s = SIGN[p[2]!]; return s ? { kind: 'glyph', badge: 'MC', mark: `${s}${T}` } : LOGO; }
      if (p[1] === 'house') { const g = PLANET[p[2]!]; return g ? { kind: 'glyph', badge: g, mark: p[3]! } : LOGO; }
      if (p[1] === 'aspect') { const a = PLANET[p[2]!], b = PLANET[p[3]!], x = ASPECT[p[4]!]; return a && b && x ? { kind: 'glyph', badge: x, mark: `${a}${x}${b}` } : LOGO; }
      return LOGO;
    case 'tuvi':
      // the palace as the badge; for a star, the star's phase behind the card
      if (p[1] === 'star') return icon(p[3], STAR_PHASE[p[2]!] ?? p[3]);
      if (p[1] === 'palace') return icon(p[2]);
      if (p[1] === 'element') return icon(p[4]);
      if (p[1] === 'annual') return icon(p[3]);
      if (p[1] === 'decade') return icon(p[3]);
      if (p[1] === 'amduong') return icon('amduong');
      return LOGO;
    case 'bazi':
      if (p[1] === 'day_master') return icon(STEM_PHASE[p[2]!]);
      if (p[1] === 'element') return icon(p[3]);
      if (p[1] === 'strength') return icon(p[2] === 'vuong' ? 'strong' : 'gentle');
      if (p[1] === 'annual') return icon(TEN_GOD[p[3]!]);
      if (p[1] === 'pillar' || p[1] === 'luck') return icon(TEN_GOD[p[3]!]);
      return LOGO;
    default: return LOGO;
  }
}
