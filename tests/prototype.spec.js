import { test, expect } from '@playwright/test';

for (const width of [390, 834, 1440]) {
  test(`six pages mount Vue without runtime errors at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const path of ['index', 'catalog', 'film', 'room', 'profile', 'components']) {
      await page.goto(`/${path}.html${path === 'film' ? '?film=dune-2' : ''}`);
      await expect(page.locator('#app[data-v-app] .topbar')).toBeVisible();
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

test('room chat sends and keeps its newest message visible', async ({ page }) => {
  await page.goto('/room.html?film=oppenheimer');
  await expect(page.locator('#roomTitle')).toHaveText('Оппенгеймер');
  await page.locator('#chatInput').fill('Проверка Vue');
  await page.locator('.chat__send').click();
  await expect(page.locator('#chatBody')).toContainText('Проверка Vue');
  await page.locator('#settingsToggle').click();
  await expect(page.locator('#settingsToggle')).toHaveAttribute('aria-expanded', 'true');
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
