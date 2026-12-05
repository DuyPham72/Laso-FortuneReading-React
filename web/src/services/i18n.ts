import { starEn } from '@laso/readings/glossary';
// Two languages, Vietnamese by default. `?lang=en` (or `vi`) in the address wins over the stored choice, so README
// screenshots can ask for English. Strings sit where they are used: t('tiếng Việt', 'English').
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
  'Cục hòa Bản Mệnh': 'Cuc and birth element agree', 'Bản Mệnh sinh Cục': 'The birth element feeds the Cuc', 'Cục sinh Bản Mệnh': 'The Cuc feeds the birth element',
  'Bản Mệnh khắc Cục': 'The birth element controls the Cuc', 'Cục khắc Bản Mệnh': 'The Cuc controls the birth element',
};
/** A BaZi relation kind, or the Tử Vi Cuc–birth element relation, named by the engine in Vietnamese. */
export const relation = (vi: string) => t(vi, REL_EN[vi] ?? vi);
if (hasWindow && LANG === 'en') document.title = 'NurtuRealm — your birth chart';
// Stems and branches in English, the way English BaZi books name them: a stem by its yin/yang and element
// (Giáp = Yang Wood), a branch by its animal (Tý = Rat; Mão stays the Vietnamese Cat).
const STEM_EN: Record<string, string> = { Giáp: 'Yang Wood', Ất: 'Yin Wood', Bính: 'Yang Fire', Đinh: 'Yin Fire', Mậu: 'Yang Earth', Kỷ: 'Yin Earth', Canh: 'Yang Metal', Tân: 'Yin Metal', Nhâm: 'Yang Water', Quý: 'Yin Water' };
const BRANCH_EN: Record<string, string> = { Tý: 'Rat', Sửu: 'Ox', Dần: 'Tiger', Mão: 'Cat', Thìn: 'Dragon', Tỵ: 'Snake', Ngọ: 'Horse', Mùi: 'Goat', Thân: 'Monkey', Dậu: 'Rooster', Tuất: 'Dog', Hợi: 'Pig' };
export const stemName = (vi: string) => t(vi, STEM_EN[vi] ?? vi);
export const branchName = (vi: string) => t(vi, BRANCH_EN[vi] ?? vi);
/** A stem-branch pair such as "Đinh Mão": in English "Yin Fire Cat". */
export const ganzhi = (vi: string) => { const [s, b] = vi.split(' '); return t(vi, b ? `${STEM_EN[s!] ?? s} ${BRANCH_EN[b] ?? b}` : STEM_EN[s!] ?? vi); };
/** The same pair in English with the original after it, for headings: "Yin Fire Cat (Đinh Mão)". */
export const ganzhiFull = ganzhi;
const NAYIN_EN: Record<string, string> = { 'Hải Trung Kim': 'Metal in the sea', 'Lư Trung Hỏa': 'Fire in the stove', 'Đại Lâm Mộc': 'Wood of the big forest', 'Lộ Bàng Thổ': 'Earth by the road', 'Kiếm Phong Kim': 'Metal of the sword', 'Sơn Đầu Hỏa': 'Fire on the mountain top', 'Giản Hạ Thủy': 'Water of the stream', 'Thành Đầu Thổ': 'Earth on the city wall', 'Bạch Lạp Kim': 'Metal in white wax', 'Dương Liễu Mộc': 'Wood of the willow', 'Tuyền Trung Thủy': 'Water of the spring', 'Ốc Thượng Thổ': 'Earth on the roof', 'Tích Lịch Hỏa': 'Fire of thunder', 'Tùng Bách Mộc': 'Wood of the pine', 'Trường Lưu Thủy': 'Water of the long river', 'Sa Trung Kim': 'Metal in the sand', 'Sơn Hạ Hỏa': 'Fire under the mountain', 'Bình Địa Mộc': 'Wood of the plain', 'Bích Thượng Thổ': 'Earth on the wall', 'Kim Bạch Kim': 'Metal of gold leaf', 'Phú Đăng Hỏa': 'Fire of the lamp', 'Thiên Hà Thủy': 'Water of the sky river', 'Đại Trạch Thổ': 'Earth of the big road', 'Thoa Xuyến Kim': 'Metal of jewellery', 'Tang Đố Mộc': 'Wood of the mulberry', 'Đại Khê Thủy': 'Water of the big stream', 'Sa Trung Thổ': 'Earth in the sand', 'Thiên Thượng Hỏa': 'Fire in the sky', 'Thạch Lựu Mộc': 'Wood of the pomegranate', 'Đại Hải Thủy': 'Water of the ocean' };
/** The "sound element" of a stem-branch pair (Hải Trung Kim = Metal in the sea). */
export const nayin = (vi: string) => t(vi, NAYIN_EN[vi] ?? vi);
// Engine sentences (method notes, warnings, BaZi relations) are written in Vietnamese with numbers and names
// filled in; in English mode they are rewritten by pattern. An unknown sentence stays as it is.
const WORDS: [string, string][] = [
  ['Âm lịch Việt Nam trước 1968 / miền Nam trước 1975 (UTC+8)', 'Vietnamese lunar calendar before 1968 / the South before 1975 (UTC+8)'],
  ['Âm lịch Việt Nam (kinh tuyến 105°Đ, UTC+7)', 'Vietnamese lunar calendar (105°E, UTC+7)'], ['Âm lịch Trung Quốc (UTC+8)', 'Chinese lunar calendar (UTC+8)'],
  ['(miền Bắc)', '(North)'], ['(miền Nam)', '(South)'], ['(nhập tay)', '(entered by hand)'],
];
const words = (s: string) => WORDS.reduce((a, [v, e]) => a.split(v).join(e), s);
const ENGINE_EN: [RegExp, (...m: string[]) => string][] = [
  [/^Hoàng đạo nhiệt đới, địa tâm, vị trí biểu kiến \(xuân phân thật của ngày\) — astronomy-engine \(MIT\)\.$/, () => 'Tropical zodiac, seen from Earth, apparent positions (true equinox of the date) — astronomy-engine (MIT).'],
  [/^Hệ nhà: (.+); ASC\/MC từ giờ sao biểu kiến và độ nghiêng hoàng đạo thật\.$/, (_, h) => `House system: ${h}; ASC/MC from apparent sidereal time and the true tilt of the ecliptic.`],
  [/^Orb: (.+)\. Áp sát\/rời xa theo vận tốc tức thời\.$/, (_, o) => `Orbs: ${o}. Applying or separating by the speed at that moment.`],
  [/^Trụ năm, trụ tháng: .+$/, () => 'Year and month pillars: change at the solar terms (Start of Spring and the first term of each month), at the exact moment, worked out with astronomy-engine.'],
  [/^Trụ ngày, trụ giờ: theo (giờ mặt trời thật|giờ địa phương) tại nơi sinh(; giờ Tý 23:00–23:59 tính sang ngày hôm sau)?\.$/, (_, c, z) => `Day and hour pillars: by ${c === 'giờ mặt trời thật' ? 'true solar time' : 'local clock time'} at the birthplace${z ? '; 23:00–23:59 counts as the next day' : ''}.`],
  [/^Đếm ngũ hành: can lộ \(trừ nhật chủ\) = 1; tàng can theo vị trí = (.+)\.$/, (_, w) => `Element count: each visible stem (except the day master) = 1; hidden stems by position = ${w}.`],
  [/^Vượng\/nhược: .+ chi tháng nhân ([\d,.]+); ≥ 0,5 là vượng\. .+$/, (_, f) => `Strong or gentle: the share of the same element plus the element that feeds the day master, with the month branch counted ×${f.replace(',', '.')}; 0.5 or more is strong. Schools score this differently.`],
  [/^Khởi vận: .+$/, () => 'Start of the 10-year periods: the minutes to the next solar term (forward) or from the last one (backward); 3 days = 1 year.'],
  [/^Không rõ giờ sinh: chỉ có 3 trụ\.$/, () => 'Birth time unknown: only 3 pillars.'],
  [/^Âm lịch Việt Nam \((.+)\); năm (\S+ \S+), tháng (\d+)( nhuận)?, ngày (\d+), giờ (\S+)\.$/, (_, c, y, mo, l, d, h) => `Lunar date (${words(c!)}): year ${ganzhi(y!)}, month ${mo}${l ? ' (leap)' : ''}, day ${d}, hour of the ${branchName(h!)}.`],
  [/^Quy tắc an sao: .+$/, () => 'Star placement: the Vietnamese school, ported from lasotuvi (MIT) after master Thiên Lương; star brightness from the same source.'],
  [/^Khôi Việt: theo câu (.+)\.$/, (_, v) => `Senior and Surprise Helper stars: by the verse ${v}.`],
  [/^Khôi Việt: theo bảng của lasotuvi \(Thiên Lương\)\.$/, () => 'Senior and Surprise Helper stars: by the lasotuvi table (Thiên Lương).'],
  [/^Thiên Giải: tháng Giêng ở Thân.+$/, () => 'Sky Relief star: the first lunar month in the Monkey palace, one palace forward each month.'],
  [/^Thiên Giải: theo Thiên Lương.+$/, () => 'Sky Relief star: after Thiên Lương, counting forward and skipping palaces.'],
  [/^Tứ Hóa: bảng phổ biến ở Việt Nam (\(.+\))\.$/, (_, x) => `Four Transformations: the table common in Vietnam ${x}.`],
  [/^Tứ Hóa: theo cụ Thiên Lương (\(.+\))\.$/, (_, x) => `Four Transformations: after master Thiên Lương ${x}.`],
  [/^Tháng nhuận tính như tháng thường cùng số\.$/, () => 'A leap month is read as the normal month with the same number.'],
  [/^Tháng nhuận: ngày 1–15 .+$/, () => 'Leap month: days 1–15 count as that month, from day 16 as the next month.'],
  // warnings
  [/^Không rõ giờ sinh: bản đồ sao .+$/, () => 'Birth time unknown: the natal chart leaves out houses and the Ascendant, BaZi has only 3 pillars, and Purple Star needs you to choose an hour.'],
  [/^Giờ ở Việt Nam 1945–1975 .+ Đang dùng (.+): (UTC[^.]+)\. .+$/, (_, z, u) => `Clock time in Vietnam in 1945–1975 changed by region and period. Using ${words(z!)}: ${u}. If the birth certificate used another zone, enter the UTC offset.`],
  [/^Nơi sinh gần vĩ tuyến 17 .+$/, () => 'The birthplace is near the 17th parallel (the 1954–1975 border): choose North or South in the advanced options.'],
  [/^Miền Bắc chuyển từ UTC\+8 sang UTC\+7 .+$/, () => 'The North moved from UTC+8 to UTC+7 in October 1954; the exact day is not known.'],
  [/^Năm 1975 miền Nam chuyển .+$/, () => 'In 1975 the South moved its lunar calendar from UTC+8 to UTC+7; the exact day has no source yet. If the lunar date in family papers differs, choose the calendar in the advanced options.'],
  [/^Giờ này xảy ra hai lần do đổi giờ \((UTC[^)]+)\)\. Đã chọn lần đầu \((UTC[^)]+)\).+$/, (_, a, b) => `This time happened twice because the clocks changed (${a}). The first one was used (${b}); enter the UTC offset if needed.`],
  [/^Giờ này không tồn tại .+ \((UTC[^)]+)\)\.$/, (_, a) => `This time did not exist because the clocks jumped forward. The offset before the change was used (${a}).`],
  [/^Vĩ độ (\S+)° nằm trong vòng cực.+$/, (_, l) => `Latitude ${l}° is inside the polar circle: the Ascendant and houses are unstable; Whole Sign houses are better.`],
  [/^Ở vĩ độ (\S+)° hệ nhà Placidus không xác định.+$/, (_, l) => `At latitude ${l}° Placidus houses cannot be worked out; Whole Sign houses were used.`],
  [/^Không rõ giờ sinh: không tính Ascendant.+$/, () => 'Birth time unknown: no Ascendant, MC or houses; the Moon may be off by up to about 7° (worked out for 12:00).'],
];
/** A time-zone label or calendar name from the engine. */
export const zoneName = (vi: string) => t(vi, words(vi));
const SUM_EN: Record<string, string> = { 'cá nhân': 'personal', 'xã hội': 'social', ngày: 'day', tháng: 'month', năm: 'year', trời: 'sky', đất: 'earth', nữ: 'female', nam: 'male' };
/** A Destiny Matrix sum ("ngày 21 = 21", "trời(9) + đất(3)") with its words in the chosen language. */
export const sumText = (vi: string) => t(vi, vi.replace(/cá nhân|xã hội|ngày|tháng|năm|trời|đất|nữ|nam/g, (w) => SUM_EN[w]!));
/** An engine sentence in the chosen language. */
export const engineLine = (vi: string) => {
  if (LANG !== 'en') return vi;
  for (const [re, f] of ENGINE_EN) { const m = vi.match(re); if (m) return f(...m); }
  return vi;
};
const REL_WORD: [RegExp, string][] = [
  [/ hợp thành cục (\S+)$/, ' join into a $1 group'], [/ bán hợp (\S+)$/, ' half-join into $1'], [/, hóa (\S+)$/, ', becoming $1'],
  [/ và (.+) tự hình$/, ' and $1 strain each other'], [/ hợp /, ' joins '], [/ xung /, ' clashes with '], [/ hình /, ' strains '], [/ hại /, ' harms '], [/ phá /, ' breaks '],
  [/\(vô ân\)/, '(ungrateful)'], [/\(trì thế\)/, '(power)'], [/\(vô lễ\)/, '(rude)'],
];
const PILLAR_EN: Record<string, string> = { năm: 'year', tháng: 'month', ngày: 'day', giờ: 'hour' };
/** A BaZi relation sentence ("Tý (năm) xung Ngọ (ngày)") in the chosen language: "Rat (year) clashes with Horse (day)". */
export const relText = (vi: string) => {
  if (LANG !== 'en') return vi;
  let s = vi.replace(/\((năm|tháng|ngày|giờ)\)/g, (_, p: string) => `(${PILLAR_EN[p]})`);
  for (const [re, e] of REL_WORD) s = s.replace(re, e);
  return s.replace(/[\p{L}]+/gu, (w) => STEM_EN[w] ?? BRANCH_EN[w] ?? EL[w] ?? w);
};

/** A Tử Vi star name in English (Emperor, Sun, Y. Year Lord…). */
export const starName = (vi: string) => t(vi, starEn(vi));

const TEN_GOD_ABBR: Record<string, string> = {
  'Tỷ Kiên': 'F', 'Kiếp Tài': 'RW', 'Thực Thần': 'EG', 'Thương Quan': 'HO', 'Thiên Tài': 'IW', 'Chính Tài': 'DW', 'Thất Sát': '7K', 'Chính Quan': 'DO', 'Thiên Ấn': 'IR', 'Chính Ấn': 'DR',
};
/** The short form English BaZi readers use (IR for Indirect Resource), for the narrow hidden-stem cells. */
export const tenGodShort = (vi: string) => t(vi, TEN_GOD_ABBR[vi] ?? vi);
