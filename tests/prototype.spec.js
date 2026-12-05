import { test, expect } from '@playwright/test';

for (const width of [390, 834, 1440]) {
  test(`seven pages mount Vue without runtime errors at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const path of ['index', 'catalog', 'film', 'room', 'profile', 'friends', 'components']) {
      await page.goto(`/${path}.html${path === 'film' ? '?film=dune-2' : ''}`);
      await expect(page.locator('#app[data-v-app] .topbar')).toBeVisible();
      await expect(page.locator('select')).toHaveCount(0);
      const layout = await page.evaluate(async () => {
        const images = [...document.querySelectorAll('img')].filter(image => image.getClientRects().length);
        const results = await Promise.allSettled(images.map(image => {
          image.loading = 'eager';
          return image.decode();
        }));
        await document.fonts.ready;
        return {
          width: document.documentElement.scrollWidth,
          broken: images.filter((_, index) => results[index].status === 'rejected').map(image => image.getAttribute('src')),
        };
      });
      expect(layout).toEqual({ width, broken: [] });
    }
    expect(errors).toEqual([]);
  });
}

test('mobile filters do not sit behind their backdrop', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/catalog.html');
  await expect(page.locator('#foundCount')).toHaveText('51');
  await page.locator('#filtersOpen').click();
  await page.locator('#genreChips button').first().click();
  await expect(page.locator('#filtersBadge')).toHaveText('1');
  await page.locator('#filtersApply').click();
  await expect(page.locator('#filters')).not.toHaveClass(/is-open/);
  await page.locator('#searchToggle').click();
  await page.locator('#searchInput').fill('дюна');
  await expect(page.locator('#searchResults .film')).toHaveCount(2);
});

test('search closes from side gutters, header and scrim but not from inside', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html');
  const toggle = page.locator('#searchToggle');
  const box = page.locator('.searchpanel__box');
  const input = page.locator('#searchInput');
  await toggle.click();
  await input.click();
  await input.fill('дюна');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const bounds = await box.boundingBox();
  expect(bounds.x).toBeGreaterThan(20);
  await page.mouse.click(15, bounds.y + 70);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await page.mouse.click(15, 25);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await page.locator('.search-scrim').click({ position: { x: 15, y: 800 } });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(toggle).toBeFocused();
});

test('room chat sends and keeps its newest message visible', async ({ page }) => {
  await page.goto('/room.html?film=oppenheimer');
  await expect(page.locator('#roomTitle')).toHaveText('Оппенгеймер');
  await page.locator('#chatInput').fill('Проверка Vue');
  await page.locator('.chat__send').click();
  await expect(page.locator('#chatBody')).toContainText('Проверка Vue');
  await page.locator('#settingsToggle').click();
  await expect(page.locator('#settingsToggle')).toHaveAttribute('aria-expanded', 'true');
});

test('auth close button does not overlap registration', async ({ page }) => {
  for (const width of [320, 390, 834, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/index.html');
    await page.evaluate(() => localStorage.setItem('mtg:mode', 'guest'));
    await page.reload();
    await page.locator('footer [data-auth="login"]').click({ timeout: 5000 });
    const close = page.locator('.modal__close');
    const tabs = page.locator('#authTabs');
    const panelLocator = page.locator('.modal__panel');
    await expect(panelLocator).toHaveCSS('transform', 'none');
    const bounds = await tabs.boundingBox();
    const panel = await panelLocator.boundingBox();
    const corner = await close.boundingBox();
    expect(corner.y - panel.y).toBeCloseTo(15, 0);
    expect(panel.x + panel.width - (corner.x + corner.width)).toBeCloseTo(15, 0);
    expect(bounds.y - (corner.y + corner.height)).toBeGreaterThanOrEqual(7);
    const signup = tabs.getByRole('button', { name: 'Регистрация' });
    await signup.click();
    await expect(tabs).toHaveAttribute('data-mode', 'signup');
    await expect.poll(async () => {
      const button = await signup.boundingBox();
      const pill = await tabs.locator('.authtabs__pill').boundingBox();
      return Math.abs(pill.x - button.x) + Math.abs(pill.width - button.width);
    }).toBeLessThan(1);
    const button = await signup.boundingBox();
    const activeBounds = await tabs.boundingBox();
    expect(activeBounds.x + activeBounds.width - (button.x + button.width)).toBeGreaterThanOrEqual(4);
    await close.click();
    await expect(page.locator('#authModal')).toHaveAttribute('aria-hidden', 'true');
  }
});

test('guest state and the shared auth modal work across pages', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('[data-guest]').click();
  await expect(page.locator('.authrow')).toBeVisible();
  await page.goto('/profile.html');
  await expect(page.locator('#editBtn')).toBeHidden();
  await page.locator('.authrow [data-auth="signup"]').click();
  await expect(page.locator('#authModal')).toHaveAttribute('aria-hidden', 'false');
  await expect(page.locator('#authTabs')).toHaveAttribute('data-mode', 'signup');
  await page.keyboard.press('Escape');
  await expect(page.locator('#authModal')).toHaveAttribute('aria-hidden', 'true');
  await page.goto('/components.html');
  await page.locator('main [data-auth="login"]').click();
  await expect(page.locator('#authModal')).toHaveAttribute('aria-hidden', 'false');
});

test('carousel and profile library remain interactive', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('[data-slide="1"]').click();
  await expect(page.locator('#heroOriginal')).toHaveText('Oppenheimer');
  await page.goto('/profile.html');
  await page.locator('[data-tab="history"]').click();
  await expect(page.locator('#libGrid .film').first()).toBeVisible();
  await page.locator('#editBtn').click();
  await page.locator('#editNick').fill('kino.nika');
  await page.locator('#saveProfile').click();
  await expect(page.locator('#profileName')).toHaveText('kino.nika');
});
