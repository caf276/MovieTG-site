import { expect, test } from '@playwright/test';

test('hero poster and search lead to the selected film', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('.hero__poster').click();
  await expect(page).toHaveURL(/film\.html\?film=dune-2$/);
  await expect(page.locator('#filmTitle')).toHaveText('Дюна: Часть вторая');
  await page.locator('#searchToggle').click();
  await page.locator('#searchInput').fill('оппенгеймер');
  await page.locator('#searchResults .film__art').click();
  await expect(page.locator('#filmTitle')).toHaveText('Оппенгеймер');
  await expect(page.locator('.film-detail__original')).toHaveText('Oppenheimer');
});

test('catalog poster opens details and creates a fresh demo room for that film', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/catalog.html?q=дюна');
  await page.locator('.film[data-id="dune-2"] .film__art').click();
  await expect(page.locator('#filmTitle')).toHaveText('Дюна: Часть вторая');
  await expect(page.locator('.film-detail__facts')).toContainText('2024');
  await expect(page.locator('.film-detail__facts')).toContainText('США, Канада');
  await expect(page.locator('.film-detail__facts')).toContainText('фантастика');
  await expect(page.locator('.film-detail__facts')).toContainText('2 ч 46 мин');
  await expect(page.locator('.film-detail__about p')).not.toBeEmpty();
  await expect(page.locator('.film-detail__arc')).toHaveAttribute('stroke-dasharray', '8.5 10');
  await page.getByRole('button', { name: 'Создать комнату' }).click();
  await expect(page).toHaveURL(/room\.html\?film=dune-2&room=[a-f0-9]{16}$/);
  await expect(page.locator('#roomTitle')).toHaveText('Дюна: Часть вторая');
  await expect(page.locator('#playerArt')).toHaveAttribute('src', /dune-2\.jpg$/);
  await expect(page.locator('#bigPlay')).toHaveAccessibleName('Смотреть');
  await expect(page.locator('#scrub')).toHaveAttribute('aria-valuenow', '0');
  await expect(page.locator('[data-member]')).toHaveCount(1);
  await expect(page.locator('#chatBody')).toContainText('Комната создана');
  await expect(page.locator('#inviteLink')).toHaveValue(page.url());
});

test('unknown film offers a way back rather than creating a room', async ({ page }) => {
  await page.goto('/film.html?film=missing');
  await expect(page.getByRole('heading', { name: 'Фильм не найден' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Создать комнату' })).toHaveCount(0);
  await page.getByRole('link', { name: 'В каталог', exact: true }).click();
  await expect(page).toHaveURL(/catalog\.html$/);
});

test('film artwork stays bounded on QHD and uses a sharp local source where available', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1440 });
  for (const id of ['dune-2', 'inception', 'oppenheimer']) {
    await page.goto(`/film.html?film=${id}`);
    const ambient = await page.locator('.film-page__ambient img').evaluate(async img => {
      await img.decode();
      const { left, right } = img.parentElement.getBoundingClientRect();
      return { left, right, viewport: document.documentElement.clientWidth, filter: getComputedStyle(img).filter };
    });
    expect(ambient.left).toBe(0);
    expect(ambient.right).toBe(ambient.viewport);
    expect(ambient.filter).toContain('blur(');
    const image = page.locator('.film-detail__art img');
    const metrics = await image.evaluate(async img => {
      await img.decode();
      const { width, height } = img.getBoundingClientRect();
      return { width, height, naturalWidth: img.naturalWidth, mask: getComputedStyle(img.parentElement).maskImage, scrollWidth: document.documentElement.scrollWidth };
    });
    expect(metrics.scrollWidth).toBe(2560);
    expect(metrics.width).toBeGreaterThanOrEqual(650);
    expect(metrics.width).toBeLessThanOrEqual(830);
    expect(metrics.mask).toContain('linear-gradient');
    if (id !== 'oppenheimer') expect(metrics.naturalWidth).toBeGreaterThanOrEqual(metrics.width);
    expect(metrics.height).toBeLessThan(790);
    await expect(page.getByRole('button', { name: 'Создать комнату' })).toBeInViewport();
  }
});
