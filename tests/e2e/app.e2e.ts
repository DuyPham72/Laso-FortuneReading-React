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
  await page.getByRole('button', { name: /^Quan lộc\s/ }).click();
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
  expect(html).toContain('<title>Về độ tin cậy — NurtuRealm</title>');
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

test('Cơ bản / Chuyên sâu: expert parts hidden by default, shown on demand, remembered', async ({ page }) => {
  const problems = guard(page);
  await page.goto(`/?tab=western${shareHash(SAMPLE)}`);
  await expect(page.getByText(/Bản đồ sao:/).first()).toBeVisible(); // one-line introduction
  await expect(page.getByRole('heading', { name: 'Bảng góc chiếu' })).toHaveCount(0);
  await expect(page.getByRole('checkbox', { name: /Ký hiệu và độ/ })).toHaveCount(0);
  await page.getByText('Chuyên sâu', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bảng góc chiếu' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Chủ tinh các nhà' })).toBeVisible();
  await page.getByRole('checkbox', { name: /Ký hiệu và độ/ }).check();
  await expect(page.locator('.wheel-label').filter({ hasText: '☉' })).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bảng góc chiếu' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('Tử Vi lưu niên and the year picker', async ({ page }) => {
  const problems = guard(page);
  await page.addInitScript(() => localStorage.setItem('laso:mode', 'expert'));
  await page.goto(`/?tab=tuvi${shareHash(SAMPLE)}`);
  const year = new Date().getFullYear();
  await expect(page.locator('.tv-luu')).toHaveCount(0);
  await page.getByRole('checkbox', { name: /Hiện lưu niên/ }).check();
  await expect(page.locator('.tv-luu').filter({ hasText: 'L.Thái Tuế' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Năm sau' }).click();
  await expect(page.getByRole('group', { name: 'Năm đang xem' })).toContainText(String(year + 1));
  await expect(page.getByRole('checkbox', { name: new RegExp(`Hiện lưu niên năm ${year + 1}`) })).toBeVisible();
  await page.getByRole('button', { name: 'Về năm nay' }).click();
  await expect(page.getByRole('group', { name: 'Năm đang xem' })).toContainText(String(year));
  expect(problems).toEqual([]);
});

test('Thần số học: chart switch, pinnacles, Đường đời method', async ({ page }) => {
  const problems = guard(page);
  await page.addInitScript(() => localStorage.setItem('laso:mode', 'expert'));
  await page.goto(`/?tab=numerology${shareHash(SAMPLE)}`);
  await page.getByText('Tên', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Biểu đồ tên' }).first()).toBeVisible(); // phones show one heading, desktop two
  await expect(page.locator('.ctx-term', { hasText: 'trên biểu đồ tên' }).first()).toBeVisible();
  await page.locator('.bgrid .pick').filter({ hasText: /^1+$/ }).click(); // a cell narrows the chart's readings to its number
  await expect(page.locator('.bgrid .pick.on')).toHaveCount(1);
  await expect(page.locator('.ctx-term', { hasText: /^Số [2-9] xuất hiện/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Xem cả biểu đồ' }).click();
  await expect(page.locator('.bgrid .pick.on')).toHaveCount(0);
  await expect(page.locator('.pin-table tr.now')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: /Số Đường đời 33\/6/ })).toBeVisible(); // 2+1+0+3+1+9+9+8 = 33
  await page.getByText('Tuỳ chọn cho người đã biết').click();
  await page.getByRole('combobox', { name: 'Đường đời' }).selectOption('reduce-parts'); // 3 + 3 + 9 = 15 → 6
  await expect(page.getByRole('heading', { name: /^Số Đường đời 6$/ })).toBeVisible();
  expect(problems).toEqual([]);
});

test('Bát Tự relations and Ma Trận tables only in the expert view; form explains the systems', async ({ page }) => {
  const problems = guard(page);
  await page.goto(`/?tab=bazi${shareHash(SAMPLE)}`);
  await expect(page.getByRole('heading', { name: 'Hợp, xung trong lá số' })).toHaveCount(0);
  await page.getByText('Chuyên sâu', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Hợp, xung trong lá số' })).toBeVisible();
  await expect(page.getByRole('rowheader', { name: 'Trường sinh' })).toBeVisible();
  await page.getByRole('tab', { name: 'Ma Trận Định Mệnh' }).click();
  await expect(page.getByRole('heading', { name: 'Các điểm trên ma trận' })).toBeVisible();
  await page.getByText('Cơ bản', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Các điểm trên ma trận' })).toHaveCount(0);
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.goto('/');
  await expect(page.getByText('Năm hệ thống này là gì?')).toBeVisible();
  expect(problems).toEqual([]);
});

test('phone: guides start folded; Tử Vi palace names pinned while reading, a tap on the board jumps to the palace', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1000) > 640, 'phone layout only');
  const problems = guard(page);
  await page.addInitScript(() => localStorage.setItem('laso:tuvi-guide', 'open')); // an "open" remembered from an older version
  await page.goto(`/?tab=tuvi${shareHash(SAMPLE)}`);
  await expect(page.locator('details.guide')).not.toHaveAttribute('open', '');
  const bar = page.locator('.theme-sticky');
  await expect(bar.getByRole('button')).toHaveCount(12);
  await page.getByRole('button', { name: /^Quan lộc\s/ }).click();
  await expect(page.locator('.panel-head .big-chip')).toHaveText('Quan lộc');
  await expect(page.locator('.panel-head')).toBeInViewport();
  await page.evaluate(() => scrollBy(0, 1500));
  await expect(bar).toBeInViewport();
  await bar.getByRole('button', { name: 'Tài bạch' }).click();
  await expect(page.locator('.panel-head .big-chip')).toHaveText('Tài bạch');
  await expect(page.locator('.panel-head')).toBeInViewport();
  expect(problems).toEqual([]);
});

test('phone: Tổng hợp theme chips stay pinned while reading and jump to the new theme', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1000) > 640, 'phone layout only');
  const problems = guard(page);
  await page.goto(`/${shareHash(SAMPLE)}`);
  await page.evaluate(() => scrollTo(0, 2200));
  const bar = page.locator('.theme-sticky');
  await expect(bar).toBeInViewport();
  await bar.getByRole('button', { name: 'Tình cảm' }).click();
  await expect(page.getByRole('heading', { name: 'Quan hệ, tình cảm' })).toBeInViewport();
  expect(problems).toEqual([]);
});

test('phone: Thần số học number names pinned while reading', async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 1000) > 640, 'phone layout only');
  const problems = guard(page);
  await page.goto(`/?tab=numerology${shareHash(SAMPLE)}`);
  const bar = page.locator('.theme-sticky');
  await expect(bar.getByRole('button')).toHaveCount(8);
  await page.evaluate(() => scrollBy(0, 2500));
  await expect(bar).toBeInViewport();
  await bar.getByRole('button', { name: /^Sứ mệnh/ }).click();
  await expect(page.getByRole('heading', { name: /^Số Sứ mệnh/ })).toBeInViewport();
  expect(problems).toEqual([]);
});

test('Bát Tự: a pillar is a button; its card explains it', async ({ page }) => {
  const problems = guard(page);
  await page.goto(`/?tab=bazi${shareHash(SAMPLE)}`);
  await expect(page.getByRole('heading', { name: /^Trụ ngày /, level: 3 })).toBeVisible(); // the day pillar by default
  await page.getByRole('button', { name: 'Năm', exact: true }).click();
  await expect(page.getByRole('heading', { name: /^Trụ năm /, level: 3 })).toBeInViewport();
  await expect(page.getByText(/Gốc gác, gia đình lớn/)).toBeVisible();
  expect(problems).toEqual([]);
});

test('Ma Trận: one zone at a time; a zone on the chart lights up and its readings show', async ({ page }) => {
  const problems = guard(page);
  await page.goto(`/?tab=matrix${shareHash(SAMPLE)}`);
  await expect(page.locator('.mx-zone-read')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Vùng chân dung', level: 2 })).toBeVisible();
  await page.locator('.mx-zone').filter({ hasText: 'Đường tình duyên' }).click();
  await expect(page.locator('.mx-zone-read')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Đường tình duyên', level: 2 })).toBeInViewport();
  await page.locator('.mx-zone').filter({ hasText: 'Đường tình duyên' }).click(); // tap again: stays chosen
  await expect(page.getByRole('heading', { name: 'Đường tình duyên', level: 2 })).toBeVisible();
  expect(problems).toEqual([]);
});

test('Bản đồ sao: one point at a time; every point has its readings', async ({ page }) => {
  await page.goto(`/?tab=western${shareHash(SAMPLE)}`);
  await expect(page.locator('.panel-head h2')).toHaveText('Mặt Trời');
  await expect(page.locator('.reading .pending')).toHaveCount(0);
  const rows = page.locator('table.data tbody tr[aria-selected]');
  const n = await rows.count();
  expect(n).toBeGreaterThan(12);
  for (let i = 0; i < n; i++) {
    await rows.nth(i).click();
    await expect(rows.nth(i)).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('li.reading').first()).toBeVisible();
  }
});

test('Bát Tự: each pillar has its reading; Ma Trận shows the year viewed', async ({ page }) => {
  await page.goto(`/?tab=bazi${shareHash(SAMPLE)}`);
  for (const col of ['Năm', 'Tháng', 'Giờ']) {
    await page.locator('thead .pl-col', { hasText: col }).click();
    await expect(page.locator('.pl-card + .readings li.reading')).toHaveCount(1);
  }
  await page.goto(`/?tab=matrix${shareHash(SAMPLE)}`);
  await expect(page.getByRole('heading', { name: 'Năm đang xem' })).toBeVisible();
  await expect(page.locator('.ctx-term', { hasText: /^Năm nay: năng lượng/ })).toHaveCount(1);
});

test('English mode: the switch keeps the chart open; Vietnamese stays the default', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Lập lá số' })).toBeVisible(); // Vietnamese by default
  await page.evaluate((s) => localStorage.setItem('laso:last-input', JSON.stringify(s)), SAMPLE);
  await page.reload();
  await page.getByRole('button', { name: 'Lập lá số' }).click();
  await expect(page.getByRole('tab', { name: 'Tổng hợp' })).toBeVisible();
  await page.getByRole('button', { name: 'Chuyển sang tiếng Anh' }).click();
  await expect(page.getByRole('tab', { name: 'Overview' })).toBeVisible(); // the chart reopens after the reload
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'Switch to Vietnamese' }).click();
  await expect(page.getByRole('tab', { name: 'Tổng hợp' })).toBeVisible();
});
