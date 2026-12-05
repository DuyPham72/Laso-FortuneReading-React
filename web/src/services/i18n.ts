// Two languages, Vietnamese by default. `?lang=en` (or `vi`) in the address wins over the stored choice, so README
// screenshots and shared links can ask for English. Strings sit where they are used: t('tiếng Việt', 'English').
// Switching reloads the page (every module reads LANG once), and the last input is restored after the reload.
export type Lang = 'vi' | 'en';
const hasWindow = typeof location !== 'undefined';
function pick(): Lang {
  if (!hasWindow) return 'vi'; // prerender (Node): the static pages stay Vietnamese
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'vi') return q;
  try { return localStorage.getItem('laso:lang') === 'en' ? 'en' : 'vi'; } catch { return 'vi'; }
}
export const LANG: Lang = pick();
export const t = (vi: string, en: string) => (LANG === 'en' ? en : vi);
if (hasWindow) document.documentElement.lang = LANG;

export function setLang(l: Lang) {
  try { localStorage.setItem('laso:lang', l); sessionStorage.setItem('laso:resume', '1'); } catch { /* storage unavailable: the address keeps the choice */ }
  const u = new URL(location.href);
  u.searchParams.set('lang', l);
  location.replace(u);
}
/** True once, right after a language switch: the app reopens the last chart instead of the form. */
export function resumeAfterSwitch() {
  try { const r = sessionStorage.getItem('laso:resume') === '1'; sessionStorage.removeItem('laso:resume'); return r; } catch { return false; }
}

// Names that come out of the engines in Vietnamese, for the English charts.
const EL: Record<string, string> = { Mộc: 'Wood', Hỏa: 'Fire', Hoả: 'Fire', Thổ: 'Earth', Kim: 'Metal', Thủy: 'Water', Thuỷ: 'Water' };
export const el = (vi: string) => t(vi, EL[vi] ?? vi);
const SIGNS_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const SIGNS_VI = ['Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'];
export const sign = (i: number) => t(SIGNS_VI[i]!, SIGNS_EN[i]!);
export const signName = (vi: string) => { const i = SIGNS_VI.indexOf(vi); return i < 0 ? vi : sign(i); };
const BODY_EN: Record<string, string> = {
  Sun: 'Sun', Moon: 'Moon', Mercury: 'Mercury', Venus: 'Venus', Mars: 'Mars', Jupiter: 'Jupiter', Saturn: 'Saturn', Uranus: 'Uranus',
  Neptune: 'Neptune', Pluto: 'Pluto', TrueNode: 'North Node (true)', MeanNode: 'North Node (mean)', MeanLilith: 'Lilith (mean)',
};
export const body = (id: string, vi: string) => t(vi, BODY_EN[id] ?? vi);
const PALACE_EN: Record<string, string> = {
  Mệnh: 'Self', 'Phụ mẫu': 'Parents', 'Phúc đức': 'Fortune', 'Điền trạch': 'Property', 'Quan lộc': 'Career', 'Nô bộc': 'Friends',
  'Thiên di': 'Travel', 'Tật ách': 'Health', 'Tài bạch': 'Wealth', 'Tử tức': 'Children', 'Phu thê': 'Spouse', 'Huynh đệ': 'Siblings', Thân: 'Body',
};
export const palace = (vi: string) => t(vi, PALACE_EN[vi] ?? vi);
const TEN_GOD_EN: Record<string, string> = {
  'Tỷ Kiên': 'Friend', 'Kiếp Tài': 'Rob Wealth', 'Thực Thần': 'Eating God', 'Thương Quan': 'Hurting Officer', 'Thiên Tài': 'Indirect Wealth',
  'Chính Tài': 'Direct Wealth', 'Thất Sát': 'Seven Killings', 'Chính Quan': 'Direct Officer', 'Thiên Ấn': 'Indirect Resource', 'Chính Ấn': 'Direct Resource',
};
export const tenGod = (vi: string) => t(vi, TEN_GOD_EN[vi] ?? vi);
const BRIGHT_EN: Record<string, string> = { miếu: 'exalted', vượng: 'strong', đắc: 'favoured', bình: 'neutral', hãm: 'weak' };
export const bright = (vi: string) => t(vi, BRIGHT_EN[vi] ?? vi);
const BODY_VI_EN: Record<string, string> = {
  'Mặt Trời': 'Sun', 'Mặt Trăng': 'Moon', 'Sao Thủy': 'Mercury', 'Sao Kim': 'Venus', 'Sao Hỏa': 'Mars', 'Sao Mộc': 'Jupiter', 'Sao Thổ': 'Saturn',
  'Sao Thiên Vương': 'Uranus', 'Sao Hải Vương': 'Neptune', 'Sao Diêm Vương': 'Pluto',
};
/** A planet named by the engine in Vietnamese ("Sao Kim"), for the English tables. */
export const bodyVi = (vi: string) => t(vi, BODY_VI_EN[vi] ?? vi);

// The nine drum themes and the trait labels (readings/vocab is Vietnamese; English lives with the UI).
const THEME_EN: Record<string, [string, string]> = {
  core: ['Core personality', 'Core'], emotion: ['Emotions', 'Emotions'], mind: ['Thinking', 'Mind'], career: ['Work and career', 'Career'],
  money: ['Money', 'Money'], relationships: ['Love and relationships', 'Love'], family: ['Family', 'Family'], growth: ['Challenges and lessons', 'Lessons'],
  now: ['The present period', 'Now'],
};
const THEME_VI: Record<string, [string, string]> = {
  core: ['Tính cách cốt lõi', 'Cốt lõi'], emotion: ['Cảm xúc', 'Cảm xúc'], mind: ['Tư duy', 'Tư duy'], career: ['Công việc, sự nghiệp', 'Sự nghiệp'],
  money: ['Tiền bạc', 'Tiền bạc'], relationships: ['Quan hệ, tình cảm', 'Tình cảm'], family: ['Gia đình', 'Gia đình'], growth: ['Thử thách, bài học', 'Bài học'],
  now: ['Giai đoạn hiện tại', 'Hiện tại'],
};
export const themeTitle = (k: string) => (LANG === 'en' ? THEME_EN : THEME_VI)[k]?.[0] ?? k;
export const themeShort = (k: string) => (LANG === 'en' ? THEME_EN : THEME_VI)[k]?.[1] ?? k;
const LABEL_EN: Record<string, string> = {
  independent: 'independent', cooperative: 'cooperative', leader: 'leading', caring: 'caring', analytical: 'analytical', intuitive: 'intuitive',
  creative: 'creative', practical: 'practical', disciplined: 'disciplined', free: 'free-spirited', sociable: 'outgoing', reserved: 'reserved',
  sensitive: 'sensitive', steady: 'steady', ambitious: 'ambitious', idealistic: 'idealistic', expressive: 'expressive', responsible: 'responsible',
  adventurous: 'adventurous', cautious: 'cautious', harmonious: 'harmonious', learning: 'curious', newStart: 'new start', consolidate: 'consolidating',
  change: 'change', reflect: 'reflection', harvest: 'harvest', connect: 'connection',
};
/** A trait label, given its key and its Vietnamese text. */
export const label = (k: string, vi: string) => t(vi, LABEL_EN[k] ?? vi);
const STAGE_EN: Record<string, string> = {
  'Trường sinh': 'Birth', 'Mộc dục': 'Bath', 'Quan đới': 'Cap and belt', 'Lâm quan': 'Coming of age', 'Đế vượng': 'Peak', Suy: 'Decline',
  Bệnh: 'Sickness', Tử: 'Rest', Mộ: 'Tomb', Tuyệt: 'Severed', Thai: 'Conception', Dưỡng: 'Nurture',
};
/** One of the twelve life stages (Trường sinh) of BaZi. */
export const stage = (vi: string) => t(vi, STAGE_EN[vi] ?? vi);
const DIGNITY_EN: Record<string, string> = { Miếu: 'Domicile', Vượng: 'Exaltation', Tù: 'Detriment', Hãm: 'Fall' };
export const dignity = (vi: string) => t(vi, vi.split(', ').map((d) => DIGNITY_EN[d] ?? d).join(', ')); // several can apply ("Miếu, Vượng")
const REL_EN: Record<string, string> = {
  'Bán hợp': 'Half combination', 'Lục hại': 'Harm', 'Lục hợp': 'Six combination', 'Lục xung': 'Clash', 'Tam hình': 'Three punishment',
  'Tam hội': 'Seasonal combination', 'Tam hợp': 'Three combination', 'Thiên can ngũ hợp': 'Stem combination', 'Thiên can tương xung': 'Stem clash',
  'Tự hình': 'Self punishment', 'Tương hình': 'Punishment', 'Tương phá': 'Break',
  'Cục hòa Bản Mệnh': 'Bureau and birth element agree', 'Bản Mệnh sinh Cục': 'The birth element feeds the bureau', 'Cục sinh Bản Mệnh': 'The bureau feeds the birth element',
  'Bản Mệnh khắc Cục': 'The birth element controls the bureau', 'Cục khắc Bản Mệnh': 'The bureau controls the birth element',
};
/** A BaZi relation kind, or the Tử Vi bureau–birth element relation, named by the engine in Vietnamese. */
export const relation = (vi: string) => t(vi, REL_EN[vi] ?? vi);
if (hasWindow && LANG === 'en') document.title = 'NurtuRealm — your birth chart';
const TEN_GOD_ABBR: Record<string, string> = {
  'Tỷ Kiên': 'F', 'Kiếp Tài': 'RW', 'Thực Thần': 'EG', 'Thương Quan': 'HO', 'Thiên Tài': 'IW', 'Chính Tài': 'DW', 'Thất Sát': '7K', 'Chính Quan': 'DO', 'Thiên Ấn': 'IR', 'Chính Ấn': 'DR',
};
/** The short form English BaZi readers use (IR for Indirect Resource), for the narrow hidden-stem cells. */
export const tenGodShort = (vi: string) => t(vi, TEN_GOD_ABBR[vi] ?? vi);
