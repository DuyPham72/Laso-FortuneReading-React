// Summary card (1080×1350 PNG) drawn on a canvas in the browser; nothing is uploaded.
import { t, el, sign, signName, themeShort } from './i18n';
import type { ComputeResult } from './compute.worker';
import { echo, echoOpacity } from './synthesis';
import { drumMark } from '../charts/drum';
import { RING_ORDER, SYSTEM_META } from './systems';

const W = 1080, H = 1350;
const C = { ground: '#f7f1e8', surface: '#fffcf7', ink: '#2b1d10', muted: '#6b5640', shell: '#4a3220', shellInk: '#fbf3e7', sun: '#c8862e', bronze: '#9a5410' };
// Light-theme system hues (the canvas has no CSS variables). Rings and lines follow RING_ORDER, the tab order.
// Every ring in the accent; the agreement level is the opacity, as on the drum.
const HUE: Record<string, string> = { western: '#c8862e', tuvi: '#c8862e', bazi: '#c8862e', numerology: '#c8862e', matrix: '#c8862e' };
const SYS = RING_ORDER.map((s) => [s, HUE[s]!, SYSTEM_META[s].label] as const);
const FONT = "'Be Vietnam Pro', system-ui, sans-serif";

/** The NurtuRealm mark (200×200 design box) at (x, y) with the given size. */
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
  ctx.fillStyle = C.shellInk; ctx.font = `700 46px ${FONT}`; ctx.fillText('NurtuRealm', 152, 92);
  const m = r.moment;
  ctx.font = `500 26px ${FONT}`; ctx.textAlign = 'right';
  ctx.fillText(m.input.name ?? '', W - 60, 68);
  ctx.fillStyle = '#dccab1';
  ctx.fillText(`${m.civil.d}/${m.civil.m}/${m.civil.y}${m.timeKnown ? ` · ${String(m.civil.h).padStart(2, '0')}:${String(m.civil.mi).padStart(2, '0')}` : ''} · ${t('âm lịch', 'lunar')} ${m.lunar.day}/${m.lunar.month}/${m.lunar.year}`, W - 60, 108);
  ctx.textAlign = 'left';

  // drum face: 5 rings × 9 themes
  const cx = W / 2, cy = 560, rIn = 110, rOut = 360, ring = (rOut - rIn) / 5, step = (Math.PI * 2) / r.synthesis.length;
  ctx.fillStyle = C.surface; ctx.beginPath(); ctx.arc(cx, cy, rOut + 40, 0, Math.PI * 2); ctx.fill();
  r.synthesis.forEach((t, i) => {
    const a0 = i * step - Math.PI / 2, a1 = a0 + step;
    SYS.forEach(([s, color], k) => {
      const r1 = rOut - k * ring, r0 = r1 - ring;
      ctx.beginPath(); ctx.arc(cx, cy, r1, a0, a1); ctx.arc(cx, cy, r0, a1, a0, true); ctx.closePath();
      ctx.globalAlpha = echoOpacity(echo(t, s)); ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1;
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
  // centre: the lunar date, plain text in the hole of the rings
  ctx.fillStyle = C.ink; ctx.font = `700 40px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${m.lunar.day}/${m.lunar.month}`, cx, cy - 8);
  ctx.fillStyle = C.muted; ctx.font = `500 20px ${FONT}`; ctx.fillText(`${t('âm lịch', 'lunar')} ${m.lunar.year}`, cx, cy + 28);

  // one line per system
  const sun_ = r.western.positions.find((p) => p.body === 'Sun')!;
  const menh = r.tuvi?.palaces[r.tuvi.menhPalace];
  const text: Record<string, string> = {
    tuvi: r.tuvi && menh ? `${t('Mệnh', 'Self palace')} ${menh.majorStars.map((s) => s.name).join(', ') || t('không có sao chính', 'no major star')} · ${r.tuvi.cuc.name}` : t('Cần giờ sinh', 'Needs the birth time'),
    western: `${t('Mặt Trời ở', 'Sun in')} ${signName(sun_.signName)}${r.western.angles ? ` · ${t('Cung Mọc', 'Ascendant')} ${sign(Math.floor(r.western.angles.asc / 30))}` : ''}`,
    numerology: r.numerology ? `${t('Đường đời', 'Life path')} ${r.numerology.lifePath.display} · ${t('Sứ mệnh', 'Expression')} ${r.numerology.expression.display}` : t('Cần họ tên', 'Needs the full name'),
    matrix: `${t('Năng lượng trung tâm', 'Centre energy')} ${r.matrix.E.value}`,
    bazi: `${t('Nhật chủ', 'Day master')} ${r.bazi.dayMaster.stem} ${el(r.bazi.dayMaster.element)} · ${t(r.bazi.strength.verdict, r.bazi.strength.verdict === 'vượng' ? 'strong' : 'weak')}`,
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
  ctx.fillText(t('NurtuRealm · tính trên trình duyệt · để tham khảo, chiêm nghiệm và giải trí', 'NurtuRealm · calculated in the browser · for reference, reflection and fun'), 60, H - 40);

  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error(t('Không tạo được ảnh', 'The image could not be made')))), 'image/png'));
}

const SHORT: Record<string, string> = Object.fromEntries(['core', 'emotion', 'mind', 'career', 'money', 'relationships', 'family', 'growth', 'now'].map((k) => [k, themeShort(k)]));

export async function downloadSummary(r: ComputeResult) {
  const blob = await drawSummary(r);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `laso-${r.moment.civil.y}${String(r.moment.civil.m).padStart(2, '0')}${String(r.moment.civil.d).padStart(2, '0')}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
