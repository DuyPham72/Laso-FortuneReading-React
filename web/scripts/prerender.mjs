// After `vite build`: write static HTML for the two content pages so search engines get real text.
// The client app replaces this markup on load (no hydration needed: the pages are static prose).
import { createServer } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { MethodPage, ReliabilityPage } = await vite.ssrLoadModule('/src/pages/Pages.tsx');
  const pages = [
    { path: 'phuong-phap', Page: MethodPage, title: 'Phương pháp — NurtuRealm', description: 'Cách NurtuRealm tính âm lịch Việt Nam, múi giờ lịch sử, bản đồ sao, Tử Vi, Bát Tự, thần số học và Ma Trận Định Mệnh; nguồn và giấy phép.' },
    { path: 'do-tin-cay', Page: ReliabilityPage, title: 'Về độ tin cậy — NurtuRealm', description: 'Nghiên cứu khoa học nói gì về chiêm tinh và các hệ thống bói toán, và vì sao NurtuRealm không đưa ra lời đoán đáng sợ.' },
  ];
  for (const { path, Page, title, description } of pages) {
    const html = template
      .replace(/<title>.*?<\/title>/, `<title>${title}</title>`)
      .replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${description}" />`)
      .replace('<div id="root"></div>', `<div id="root">${renderToString(createElement(Page))}</div>`);
    // <page>.html is served at /<page> by Vercel (cleanUrls) and by vite preview.
    writeFileSync(join(dist, `${path}.html`), html);
    console.log(`prerendered /${path}`);
  }
} finally {
  await vite.close();
}
