import { expect, test } from '@playwright/test';

test('profile edit action has one label in each state', async ({ page }) => {
  await page.goto('/profile.html');
  const edit = page.getByRole('button', { name: 'Редактировать профиль', exact: true });
  await expect(edit).toBeVisible();
  await edit.click();
  await expect(page.getByRole('button', { name: 'Режим редактирования', exact: true })).toBeDisabled();
  await page.locator('#cancelEdit').click();
  await expect(edit).toBeEnabled();
});

test('home and UI kit show the current session and room cards', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html');
  const session = page.locator('#heroSession');
  await expect(session.getByText('Ника Соколова', { exact: true })).toBeVisible();
  await expect(session.getByText('Ведущая сеанса', { exact: true })).toBeVisible();
  await expect(session.locator('img')).toHaveAttribute('src', /nika\.jpg$/);
  await page.locator('[data-slide="1"]').click();
  await expect(session).toBeHidden();
  await page.goto('/components.html');
  await expect(page.locator('.kit .featured-session progress')).toHaveJSProperty('value', 51);
  await expect(page.locator('.kit .roomcard progress')).toHaveCount(2);
  await expect(page.locator('.kit .roomcard').getByRole('link', { name: 'По приглашению', exact: true })).toBeVisible();
  await expect(page.locator('.kit .tag--live')).toHaveCount(0);
  await expect(page.locator('.kit').getByText('в эфире', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Показать пароль' }).last().click();
  await expect(page.locator('#k2')).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'драма', exact: true }).click();
  await expect(page.getByRole('button', { name: 'драма', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('the ambient is one neutral layer without fixed colour blobs', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.ambient__blob, .ambient__beam')).toHaveCount(0);
  const background = await page.locator('.ambient').evaluate(el => getComputedStyle(el).backgroundImage);
  expect(background.match(/gradient/g)).toHaveLength(2);
  expect(background).not.toContain('102, 252, 241');
  expect(background).not.toContain('240, 182, 127');
});

test('surfaces stay solid, radii follow one scale and glow is gone', async ({ page }) => {
  await page.goto('/index.html');
  const computed = (selector, prop) => page.locator(selector).first().evaluate((el, p) => getComputedStyle(el)[p], prop);
  expect(await computed('.brand__mark', 'boxShadow')).toBe('none');
  expect(await computed('.brand__mark', 'backgroundImage')).toBe('none');
  expect(await computed('.btn--primary', 'boxShadow')).toBe('none');
  expect(await computed('.btn--primary', 'backgroundImage')).toBe('none');
  expect(await computed('.film__rate', 'backdropFilter')).toBe('none');
  expect(await computed('.film__rate', 'borderTopLeftRadius')).toBe('8px');
  const chip = await page.locator('.chip').first().evaluate(el => {
    const style = getComputedStyle(el);
    return { height: el.getBoundingClientRect().height, radius: style.borderTopLeftRadius };
  });
  expect(chip).toEqual({ height: 40, radius: '8px' });
  expect(await page.locator('.hero__dot').first().evaluate(el => el.getBoundingClientRect().height)).toBe(44);
  expect(await page.locator('.nav__link').first().evaluate(el => el.getBoundingClientRect().height)).toBe(44);
});

test('home keeps one proof line and does not repeat the same section action', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html');
  await expect(page.locator('.hero__social')).toHaveCount(0);
  await expect(page.locator('.hero__note')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Зайти в комнату', exact: true })).toBeVisible();
  const popular = page.locator('section[aria-labelledby="popTitle"]');
  await expect(popular.getByRole('link', { name: 'Весь каталог', exact: true })).toBeVisible();
  await expect(page.locator('.collection')).toHaveCount(3);
  await expect(page.getByText('5 фильмов', { exact: true })).toHaveCount(0);
  const heights = await page.locator('.collection').evaluateAll(cards => cards.map(card => card.getBoundingClientRect().height));
  expect(heights[0]).toBeGreaterThan(heights[1] * 1.8);
});

test('catalog reads at five columns with a meaningful rating default', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/catalog.html');
  await expect(page.locator('#ratingLabel')).toHaveText('любой');
  const columns = await page.locator('.grid-films').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(columns).toBe(5);
  const meta = await page.locator('.grid-films .film__meta').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize));
  expect(meta).toBeGreaterThanOrEqual(12);
  expect((await page.locator('.grid-films .film').first().boundingBox()).width).toBeGreaterThan(180);
});

test('profile and auth show consistent, non-recycled numbers', async ({ page }) => {
  await page.goto('/profile.html');
  await expect(page.getByText('6 из 8 открыто', { exact: true })).toBeVisible();
  await expect(page.locator('#achGrid .ach')).toHaveCount(6);
  await expect(page.getByRole('heading', { name: 'Закрытые' })).toBeVisible();
  await expect(page.locator('.ach--locked')).toHaveCount(2);
  await expect(page.locator('.profile-ava__level')).toHaveText('34');
  await expect(page.locator('#libGrid .film__flag')).toHaveCount(0);
  await page.goto('/index.html');
  await expect(page.locator('.modal__artstats')).toHaveCount(0);
  await expect(page.getByText('1 240', { exact: true })).toHaveCount(0);
});

test('the register stays human: sentence-case labels, mono for numbers only', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/catalog.html');
  await expect(page.locator('#yearFrom')).not.toContainText('любого');
  const upper = await page.evaluate(() => {
    const cs = el => getComputedStyle(el);
    return [...document.querySelectorAll('body *')].filter(el => {
      if (!el.getClientRects().length || cs(el).visibility === 'hidden' || cs(el).opacity === '0') return false;
      const r = el.getBoundingClientRect();
      return r.width > 2 && r.height > 2 && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    }).filter(el => cs(el).textTransform === 'uppercase').length;
  });
  expect(upper).toBeLessThanOrEqual(6);
  expect(await page.locator('.filters__label').first().evaluate(el => getComputedStyle(el).fontFamily)).not.toContain('JetBrains');
  expect(await page.locator('.film__meta').first().evaluate(el => getComputedStyle(el).fontFamily)).not.toContain('JetBrains');
  const zoo = await page.evaluate(() => {
    const set = new Set();
    for (const sheet of document.styleSheets) {
      let rules; try { rules = sheet.cssRules; } catch { continue; }
      for (const r of rules) if (r.selectorText?.includes(':hover')) {
        const m = r.cssText.match(/transform:\s*([^;]+)/);
        if (m) set.add(m[1].trim());
      }
    }
    return [...set];
  });
  expect(zoo.length).toBeLessThanOrEqual(6);
  expect(zoo).toContain('translateY(-2px)');
});

test('room shows sync state with lag marks, not noise', async ({ page }) => {
  await page.goto('/room.html?film=dune-2&room=demo1');
  const marks = page.locator('.player__mark');
  await expect(marks).toHaveCount(2);
  await expect(marks.nth(1)).toHaveCSS('background-color', 'rgb(255, 77, 94)');
  await expect(page.locator('#syncBadge')).toHaveCount(0);
  await expect(page.locator('.chat__head')).not.toContainText('онлайн');
  await expect(page.locator('.roompeople__count')).toHaveText('5');
});

for (const width of [320, 390, 1100, 1440]) {
  test(`room cards keep the progress and action together at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/index.html#rooms');
    await page.evaluate(() => document.fonts.ready);
    const cards = page.locator('#roomsGrid .roomcard');
    await expect(cards).toHaveCount(4);
    const geometry = await cards.evaluateAll(rooms => rooms.map(card => {
      const box = card.getBoundingClientRect();
      const progress = card.querySelector('.session-progress').getBoundingClientRect();
      const button = card.querySelector('.roomcard__foot a').getBoundingClientRect();
      return { left: box.left, right: box.right, height: box.height,
        bottomInset: box.bottom - button.bottom, gap: button.top - progress.bottom };
    }));
    for (const card of geometry) {
      expect(card.left).toBeGreaterThanOrEqual(0);
      expect(card.right).toBeLessThanOrEqual(width);
      expect(Math.abs(card.height - geometry[0].height)).toBeLessThan(1);
      expect(Math.abs(card.bottomInset - geometry[0].bottomInset)).toBeLessThan(1);
      expect(card.gap).toBeGreaterThanOrEqual(8);
      expect(card.gap).toBeLessThanOrEqual(16);
    }
  });
}
