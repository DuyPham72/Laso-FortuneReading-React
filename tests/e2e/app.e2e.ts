import { test, expect, type Page } from '@playwright/test';

const SAMPLE = { date: { kind: 'solar', y: 1998, m: 3, d: 21 }, time: { h: 9, mi: 30 }, gender: 'female', name: 'Nguyễn Văn An', place: { name: 'Hà Nội', lat: 21.025, lon: 105.841, country: 'VN' } };
const shareHash = (input: object) => `#b=${Buffer.from(JSON.stringify(input)).toString('base64url')}`;

/** Fails the test on any CSP violation or page error, and on any request leaving the origin. */
function guard(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' && /Content Security Policy|Refused to/i.test(m.text())) problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('request', (r) => { const u = new URL(r.url()); if (u.origin !== 'http://localhost:4173' && !u.protocol.startsWith('blob') && !u.protocol.startsWith('data')) problems.push(`external request: ${r.url()}`); });
  return problems;
}

test('fill the form and see the drum face', async ({ page }) => {
  const problems = guard(page);
  await page.goto('/');
  await page.getByLabel('Họ tên khai sinh').fill('Nguyễn Văn An');
  await page.getByLabel('Ngày', { exact: true }).fill('21');
  await page.getByLabel('Tháng', { exact: true }).fill('3');
  await page.getByLabel('Năm', { exact: true }).fill('1998');
  await page.getByLabel('Giờ sinh', { exact: true }).fill('09:30');
  await page.getByText('Nữ', { exact: true }).click();
  await page.getByRole('combobox', { name: 'Nơi sinh' }).fill('ha noi');
  await page.getByRole('listbox', { name: 'Gợi ý nơi sinh' }).getByRole('option').first().click();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.getByRole('heading', { name: 'Tính cách cốt lõi' })).toBeVisible();
  await expect(page.getByRole('group', { name: /Mặt trống/ })).toBeVisible();
  // birth data never appears in a request URL
  expect(page.url()).not.toContain('1998');
  expect(problems).toEqual([]);
});

test('validation names the problem', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Ngày', { exact: true }).fill('31');
  await page.getByLabel('Tháng', { exact: true }).fill('2');
  await page.getByLabel('Năm', { exact: true }).fill('2001');
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.getByText('Tháng 2/2001 có 28 ngày.')).toBeVisible();
  await expect(page.getByText(/Chọn nơi sinh/)).toBeVisible();
});

test('tabs, keyboard and the Tử Vi board', async ({ page }) => {
  const problems = guard(page);
  await page.goto(`/${shareHash(SAMPLE)}`);
  await page.getByRole('tab', { name: 'Tử Vi' }).click();
  await expect(page.locator('.tv-cuc')).toHaveText('Thủy nhị cục');
  await page.getByRole('button', { name: /^Quan lộc/ }).click();
  await expect(page.getByText('Công việc và sự nghiệp: bạn làm gì, làm theo cách nào.')).toBeVisible();
  await page.getByRole('tab', { name: 'Tử Vi' }).press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Bản đồ sao' })).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(/tab=western/);
  expect(problems).toEqual([]);
});

test('share link opens results; summary image downloads', async ({ page }) => {
  const problems = guard(page);
  await page.goto(`/${shareHash(SAMPLE)}`);
  await expect(page.getByText('Nguyễn Văn An')).toBeVisible();
  await page.getByRole('button', { name: 'Chia sẻ' }).click();
  await expect(page.getByText(/chứa ngày giờ sinh/)).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: /Tải ảnh tóm tắt/ }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('laso-19980321.png');
  const path = await file.path();
  const { statSync } = await import('node:fs');
  expect(statSync(path).size).toBeGreaterThan(20_000);
  expect(problems).toEqual([]);
});

test('a tampered share link is refused, not crashed', async ({ page }) => {
  await page.goto(`/${shareHash({ ...SAMPLE, place: { ...SAMPLE.place, lat: 999 } })}`);
  await expect(page.getByRole('heading', { name: 'Không lập được lá số' })).toBeVisible();
});

test('Xoá dữ liệu của tôi clears what was stored', async ({ page }) => {
  await page.goto(`/${shareHash(SAMPLE)}`);
  await page.evaluate(() => localStorage.setItem('laso:last-input', '{"x":1}'));
  await page.getByRole('button', { name: 'Xoá dữ liệu của tôi' }).click();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('laso:')))).toEqual([]);
  await expect(page.getByRole('heading', { name: 'Lập lá số' })).toBeVisible();
});

test('content pages are prerendered for search engines', async ({ request }) => {
  const html = await (await request.get('/do-tin-cay')).text();
  expect(html).toContain('<title>Về độ tin cậy — Laso</title>');
  expect(html).toContain('Carlson');
  const method = await (await request.get('/phuong-phap')).text();
  expect(method).toContain('Hồ Ngọc Đức');
});

test('security headers are served', async ({ request }) => {
  const res = await request.get('/');
  expect(res.headers()['content-security-policy']).toContain("script-src 'self'");
  expect(res.headers()['referrer-policy']).toBe('no-referrer');
});

test('works offline after the first visit', async ({ page, context }) => {
  await page.goto(`/${shareHash(SAMPLE)}`);
  await expect(page.getByRole('heading', { name: 'Tính cách cốt lõi' })).toBeVisible();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload(); // second load goes through the service worker and fills the cache
  await expect(page.getByRole('heading', { name: 'Tính cách cốt lõi' })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Tính cách cốt lõi' })).toBeVisible();
});
