// Zod-free constants shared by the kb and the UI (keeps zod out of the main bundle).
/** Shared themes for "Góc nhìn kết hợp" (brief §6). */
export const THEMES = {
  core: 'Tính cách cốt lõi',
  emotion: 'Cảm xúc',
  mind: 'Tư duy',
  career: 'Công việc, sự nghiệp',
  money: 'Tiền bạc',
  relationships: 'Quan hệ, tình cảm',
  family: 'Gia đình',
  growth: 'Thử thách, bài học',
  now: 'Giai đoạn hiện tại',
} as const;
export type Theme = keyof typeof THEMES;

/**
 * Controlled vocabulary of short labels. Agreement between systems is decided ONLY by these
 * hand-assigned labels (no NLP), and disagreement by the OPPOSITES pairs below.
 */
export const LABELS = {
  independent: 'độc lập', cooperative: 'hợp tác', leader: 'dẫn dắt', caring: 'chăm lo người khác',
  analytical: 'phân tích', intuitive: 'trực giác', creative: 'sáng tạo', practical: 'thực tế',
  disciplined: 'kỷ luật', free: 'thích tự do, đổi mới', sociable: 'hướng ngoại', reserved: 'kín đáo',
  sensitive: 'nhạy cảm', steady: 'bền bỉ, điềm tĩnh', ambitious: 'có chí tiến thủ', idealistic: 'lý tưởng',
  expressive: 'giàu biểu đạt', responsible: 'trách nhiệm', adventurous: 'dám thử', cautious: 'thận trọng',
  harmonious: 'hòa hợp', learning: 'ham học hỏi',
  newStart: 'khởi đầu mới', consolidate: 'củng cố, ổn định', change: 'thay đổi', reflect: 'chiêm nghiệm', harvest: 'gặt hái', connect: 'kết nối',
} as const;
export type Label = keyof typeof LABELS;

export const OPPOSITES: [Label, Label][] = [
  ['independent', 'cooperative'], ['sociable', 'reserved'], ['adventurous', 'cautious'],
  ['intuitive', 'analytical'], ['idealistic', 'practical'], ['free', 'steady'], ['change', 'consolidate'],
];

export const SYSTEMS = { numerology: 'Thần số học', matrix: 'Ma trận 22 năng lượng', bazi: 'Bát Tự', western: 'Bản đồ sao', tuvi: 'Tử Vi' } as const;
export type SystemId = keyof typeof SYSTEMS;

export const SYNTHESIS_NOTE =
  'Khi nhiều hệ thống “cùng hướng”, điều đó không chứng minh nhận định là đúng: các hệ thống dùng chung một ngày sinh, và nhiều mô tả chung chung vốn hợp với hầu hết mọi người (hiệu ứng Barnum/Forer). Hãy xem đây là gợi ý để tự chiêm nghiệm.';
