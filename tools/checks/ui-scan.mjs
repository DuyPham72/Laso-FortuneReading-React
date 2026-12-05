// Dev-only: scans every tab (desktop/phone, light/dark, two people, basic and expert view) for console errors, horizontal scroll,
// placeholder/NaN text, clipped text and WCAG AA contrast. Usage: npm run build && npm run preview, then node tools/checks/ui-scan.mjs
// Add --en to scan the English mode, which also lists Vietnamese words left in the page (names and a few kept terms aside).
import { chromium } from '@playwright/test';
const b = await chromium.launch();
const issues = [];
const EN = process.argv.includes('--en');
const L = EN
  ? { url: '/?lang=en', name: 'Full birth name', d: 'Day', m: 'Month', y: 'Year', t: 'Birth time', place: 'Birthplace', hints: 'Birthplace suggestions', go: /^Draw (the|your) chart$/, expert: 'In depth', tabs: ['Overview', 'Purple Star', 'Natal Chart', 'Numerology', 'Destiny Matrix', 'BaZi'], g: { Nữ: 'Female', Nam: 'Male' }, layers: [/Show the year|annual/i, /glyph|Symbols/i, /Chinese|Han/i] }
  : { url: '/', name: 'Họ tên khai sinh', d: 'Ngày', m: 'Tháng', y: 'Năm', t: 'Giờ sinh', place: 'Nơi sinh', hints: 'Gợi ý nơi sinh', go: 'Lập lá số', expert: 'Chuyên sâu', tabs: ['Tổng hợp', 'Tử Vi', 'Bản đồ sao', 'Thần số học', 'Ma Trận Định Mệnh', 'Bát Tự'], g: { Nữ: 'Nữ', Nam: 'Nam' }, layers: [/Hiện lưu niên/, /Ký hiệu và độ/, /Hiện chữ Hán/] };
const TABS = L.tabs;
const people = [['Lý Xuân An', '1', '6', '2006', '10:00', 'Nữ'], ['Nguyễn Văn An', '21', '3', '1998', '09:30', 'Nam']];
// Vietnamese words the English mode keeps on purpose: people and places, the system names and sources.
const KEEP = /^(Lý|Xuân|Nguyễn|Văn|Hà|Nội|Tử|Vi|Thiên|Lương|Khôi|Việt|Nam|Bát|Tự|Mậu|Giáp|Canh|ngưu|dương|Tân|phùng|Mã|Hổ|Nhật|Vũ|Âm|Đồng|Nhâm|Lương|Phụ|Phủ|Thần|số|học|Ma|Trận|Định|Mệnh|Hán|đ|NGUYỄN|THÙY)$/; // the last three: the numerology examples of Vietnamese letters
for (const [vpName, vp] of [['desk', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  for (const scheme of ['light', 'dark']) {
    for (const [name, d, m, y, t, g] of people) for (const mode of ['basic', 'expert']) {
      const p = await b.newPage({ viewport: vp, colorScheme: scheme, isMobile: vp.width < 500 });
      const tag = `${vpName}/${scheme}/${name}/${mode}`;
      p.on('console', (msg) => { if (msg.type() === 'error' || msg.type() === 'warning') issues.push(`${tag} console ${msg.type()}: ${msg.text()}`); });
      p.on('pageerror', (e) => issues.push(`${tag} pageerror: ${e.message}`));
      await p.goto('http://localhost:4173/'); await p.evaluate(() => localStorage.clear()); await p.goto('http://localhost:4173' + L.url);
      await p.getByLabel(L.name).fill(name);
      await p.getByLabel(L.d, { exact: true }).fill(d); await p.getByLabel(L.m, { exact: true }).fill(m); await p.getByLabel(L.y, { exact: true }).fill(y);
      await p.getByLabel(L.t, { exact: true }).fill(t); await p.getByText(L.g[g], { exact: true }).click();
      await p.getByRole('combobox', { name: L.place }).fill('ha noi'); await p.getByRole('listbox', { name: L.hints }).getByRole('option').first().click();
      await p.getByRole('button', { name: L.go }).first().click(); await p.locator('svg.chart-svg').first().waitFor();
      if (mode === 'expert') await p.getByText(L.expert, { exact: true }).click();
      for (const tab of TABS) {
        await p.getByRole('tab', { name: new RegExp(tab) }).first().click(); await p.waitForTimeout(250);
        // expert view: switch on the optional layers too (lưu niên, glyph labels, Hán characters)
        if (mode === 'expert') for (const box of L.layers) { const c = p.getByRole('checkbox', { name: box }); if (await c.count()) await c.check(); }
        // open all disclosures so hidden text is checked too
        await p.evaluate(() => document.querySelectorAll('details').forEach((x) => (x.open = true)));
        const r = await p.evaluate(() => {
          const out = [];
          const body = document.body.innerText;
          if (/đang được soạn|NaN|undefined|\[object/.test(body)) out.push('placeholder/NaN text: ' + (body.match(/.{0,40}(đang được soạn|NaN|undefined|\[object).{0,20}/) || [''])[0]);
          if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`horizontal scroll ${document.documentElement.scrollWidth}>${innerWidth}`);
          // contrast of text nodes
          const parse = (c) => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : null; };
          const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
          const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
          const norm = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
          const bgOf = (el) => { let stack = []; for (let e = el; e; e = e.parentElement) { const bc = getComputedStyle(e).backgroundColor; const c = norm(bc); if (c[3] > 0) { stack.push(c); if (c[3] >= 1) break; } } let base = [255, 255, 255]; for (const c of stack.reverse()) base = base.map((v, i) => v * (1 - c[3]) + c[i] * c[3]); return base; };
          const seen = new Set();
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          for (let n; (n = walker.nextNode());) {
            const el = n.parentElement; if (!el || !n.textContent.trim() || el.closest('svg,[aria-hidden="true"],.visually-hidden')) continue;
            const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0 || el.closest('.dim')) continue;
            const rect = el.getBoundingClientRect(); if (!rect.width) continue;
            const fg = norm(cs.color), bg = bgOf(el);
            const fgc = fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]));
            const L1 = lum(fgc), L2 = lum(bg), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
            const size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
            const need = size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5;
            if (ratio < need) { const k = `${el.className}|${n.textContent.trim().slice(0, 20)}`; if (!seen.has(k)) { seen.add(k); out.push(`contrast ${ratio.toFixed(2)} <${need}: "${n.textContent.trim().slice(0, 30)}" .${el.className}`); } }
            // text overflowing its box
            if (el.scrollWidth > el.clientWidth + 2 && cs.clipPath !== 'inset(50%)' && cs.overflow !== 'visible' && cs.overflowX !== 'auto' && el.clientWidth > 0) out.push(`clipped text: "${n.textContent.trim().slice(0, 30)}"`);
          }
          return out.slice(0, 15);
        });
        for (const x of r) issues.push(`${tag} [${tab}] ${x}`);
        if (EN) {
          const left = [...new Set((await p.evaluate(() => document.querySelector('main')?.innerText ?? '')).match(/\p{L}*[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹàáèéìíòóùúýÀÁĂÂĐÊÔƠƯ]\p{L}*/giu) ?? [])].filter((w) => !KEEP.test(w));
          if (left.length) issues.push(`${tag} [${tab}] Vietnamese left: ${left.slice(0, 25).join(' ')}`);
        }
      }
      await p.close();
    }
  }
}
// content pages
for (const scheme of ['light', 'dark']) {
  const p = await b.newPage({ colorScheme: scheme });
  p.on('console', (msg) => { if (msg.type() === 'error') issues.push(`${scheme} content console: ${msg.text()}`); });
  for (const u of ['/phuong-phap', '/do-tin-cay']) { const res = await p.goto('http://localhost:4173' + u); if (!res.ok()) issues.push(`${u} ${res.status()}`); }
  await p.close();
}
await b.close();
console.log(issues.length ? [...new Set(issues)].join('\n') : 'NO ISSUES');
