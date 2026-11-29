// Summary card (1080×1350 PNG) drawn on a canvas in the browser; nothing is uploaded.
import type { ComputeResult } from './compute.worker';
import { drumMark, sunPath } from '../charts/drum';
import { RING_ORDER, SYSTEM_META } from './systems';

const W = 1080, H = 1350;
const C = { ground: '#e7e4dd', surface: '#f3f1ec', ink: '#1f1b17', muted: '#5f564d', shell: '#2f2a24', shellInk: '#efe9df', sun: '#b07a3c', bronze: '#9c5f24' };
// Light-theme system hues (the canvas has no CSS variables). Rings and lines follow RING_ORDER, the tab order.
const HUE: Record<string, string> = { western: '#4f6787', tuvi: '#3f7f6b', bazi: '#8a4a2a', numerology: '#8a6d20', matrix: '#9b5f63' };
const SYS = RING_ORDER.map((s) => [s, HUE[s]!, SYSTEM_META[s].label] as const);
const FONT = "'Be Vietnam Pro', system-ui, sans-serif";

/** The 14-ray drum star, in the current fill colour. */
function sun(ctx: CanvasRenderingContext2D, cx: number, cy: number, rOut: number, rIn: number) {
  ctx.fill(new Path2D(sunPath(cx, cy, rOut, rIn)));
}
/** The Laso mark (200×200 design box) at (x, y) with the given size. */
function mark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 200, size / 200);
  ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineJoin = 'round';
  for (const p of drumMark('medium')) { if (p.stroke) { ctx.lineWidth = p.stroke; ctx.stroke(new Path2D(p.d)); } else ctx.fill(new Path2D(p.d)); }
  ctx.restore();
}

export async function drawSummary(r: ComputeResult): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = C.ground; ctx.fillRect(0, 0, W, H);
  // shell band
  ctx.fillStyle = C.shell; ctx.fillRect(0, 0, W, 150);
  mark(ctx, 52, 33, 84, C.sun);
  ctx.fillStyle = C.shellInk; ctx.font = `700 46px ${FONT}`; ctx.fillText('Laso', 152, 92);
  const m = r.moment;
  ctx.font = `500 26px ${FONT}`; ctx.textAlign = 'right';
  ctx.fillText(m.input.name ?? '', W - 60, 68);
  ctx.fillStyle = '#cfc5b7';
  ctx.fillText(`${m.civil.d}/${m.civil.m}/${m.civil.y}${m.timeKnown ? ` · ${String(m.civil.h).padStart(2, '0')}:${String(m.civil.mi).padStart(2, '0')}` : ''} · âm lịch ${m.lunar.day}/${m.lunar.month}/${m.lunar.year}`, W - 60, 108);
  ctx.textAlign = 'left';

  // drum face: 5 rings × 9 themes
  const cx = W / 2, cy = 560, rIn = 110, rOut = 360, ring = (rOut - rIn) / 5, step = (Math.PI * 2) / r.synthesis.length;
  ctx.fillStyle = C.surface; ctx.beginPath(); ctx.arc(cx, cy, rOut + 40, 0, Math.PI * 2); ctx.fill();
  r.synthesis.forEach((t, i) => {
    const a0 = i * step - Math.PI / 2, a1 = a0 + step;
    SYS.forEach(([s, color], k) => {
      const rs = t.bySystem[s] ?? [], real = rs.some((x) => !x.fallback);
      const r1 = rOut - k * ring, r0 = r1 - ring;
      ctx.beginPath(); ctx.arc(cx, cy, r1, a0, a1); ctx.arc(cx, cy, r0, a1, a0, true); ctx.closePath();
      ctx.globalAlpha = real ? 0.85 : rs.length ? 0.32 : 0.07; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1;
    });
    t.convergent.forEach((_, k) => {
      const a = a0 + (step * (k + 1)) / (t.convergent.length + 1);
      ctx.strokeStyle = C.bronze; ctx.lineWidth = 4; ctx.beginPath();
      ctx.moveTo(cx + rIn * Math.cos(a), cy + rIn * Math.sin(a)); ctx.lineTo(cx + rOut * Math.cos(a), cy + rOut * Math.sin(a)); ctx.stroke();
    });
    ctx.strokeStyle = C.surface; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(cx + rIn * Math.cos(a0), cy + rIn * Math.sin(a0)); ctx.lineTo(cx + (rOut + 40) * Math.cos(a0), cy + (rOut + 40) * Math.sin(a0)); ctx.stroke();
    const mid = a0 + step / 2, lx = cx + (rOut + 20) * Math.cos(mid), ly = cy + (rOut + 20) * Math.sin(mid);
    const lower = Math.sin(mid) > 0.0001;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(mid + Math.PI / 2 + (lower ? Math.PI : 0));
    ctx.fillStyle = C.ink; ctx.font = `600 22px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(SHORT[t.theme] ?? t.title, 0, 0);
    ctx.restore();
  });
  ctx.fillStyle = C.shell; ctx.beginPath(); ctx.arc(cx, cy, rIn, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.sun; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, 100, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = C.sun; sun(ctx, cx, cy, 96, 60);
  ctx.fillStyle = C.shell; ctx.beginPath(); ctx.arc(cx, cy, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.shellInk; ctx.font = `700 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${m.lunar.day}/${m.lunar.month}`, cx, cy);

  // one line per system
  const sun_ = r.western.positions.find((p) => p.body === 'Sun')!;
  const menh = r.tuvi?.palaces[r.tuvi.menhPalace];
  const text: Record<string, string> = {
    tuvi: r.tuvi && menh ? `Mệnh ${menh.majorStars.map((s) => s.name).join(', ') || 'không có sao chính'} · ${r.tuvi.cuc.name}` : 'Cần giờ sinh',
    western: `Mặt Trời ở ${sun_.signName}${r.western.angles ? ` · Cung Mọc ${SIGNS[Math.floor(r.western.angles.asc / 30)]}` : ''}`,
    numerology: r.numerology ? `Đường đời ${r.numerology.lifePath.display} · Sứ mệnh ${r.numerology.expression.display}` : 'Cần họ tên',
    matrix: `Năng lượng trung tâm ${r.matrix.E.value}`,
    bazi: `Nhật chủ ${r.bazi.dayMaster.stem} ${r.bazi.dayMaster.element} · ${r.bazi.strength.verdict}`,
  };
  const lines = SYS.map(([s, color, label]) => [color, label, text[s]!] as const);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = `500 24px ${FONT}`;
  const col = 104 + Math.max(...lines.map(([, label]) => ctx.measureText(label).width)) + 28;
  lines.forEach(([color, label, text], i) => {
    const y = 1000 + i * 54;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(80, y - 9, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.muted; ctx.font = `500 24px ${FONT}`; ctx.fillText(label, 104, y);
    ctx.fillStyle = C.ink; ctx.font = `600 28px ${FONT}`; ctx.fillText(text, col, y);
  });
  ctx.fillStyle = C.muted; ctx.font = `400 20px ${FONT}`;
  ctx.fillText('Laso · tính trên trình duyệt · để tham khảo, chiêm nghiệm và giải trí', 60, H - 40);

  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('Không tạo được ảnh'))), 'image/png'));
}

const SHORT: Record<string, string> = { core: 'Cốt lõi', emotion: 'Cảm xúc', mind: 'Tư duy', career: 'Sự nghiệp', money: 'Tiền bạc', relationships: 'Tình cảm', family: 'Gia đình', growth: 'Bài học', now: 'Hiện tại' };
const SIGNS = ['Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'];

export async function downloadSummary(r: ComputeResult) {
  const blob = await drawSummary(r);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `laso-${r.moment.civil.y}${String(r.moment.civil.m).padStart(2, '0')}${String(r.moment.civil.d).padStart(2, '0')}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
