import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`catalog sort keeps the chevron centered and works at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/catalog.html');
    const sort = page.locator('#sortSelect');
    const arrow = sort.locator('.catalog-sort__arrow');
    const menu = page.getByRole('menu', { name: 'Сортировка' });
    const popular = menu.getByRole('menuitemradio', { name: 'По популярности' });
    const rating = menu.getByRole('menuitemradio', { name: 'По рейтингу' });
    const center = () => arrow.evaluate(el => {
      const a = el.getBoundingClientRect();
      const b = el.closest('button').getBoundingClientRect();
      return { x: a.x + a.width / 2 - b.x, y: a.y + a.height / 2 - b.y - b.height / 2 };
    });
    const before = await center();
    expect(Math.abs(before.y)).toBeLessThan(0.5);
    await expect(arrow).toHaveCSS('transition-property', 'transform');
    await sort.click();
    await expect(popular).toBeFocused();
    await expect(popular).toHaveAttribute('aria-checked', 'true');
    await expect(arrow).toHaveCSS('transform', 'matrix(-1, 0, 0, -1, 0, 0)');
    const opened = await center();
    expect(Math.abs(opened.x - before.x)).toBeLessThan(0.5);
    expect(Math.abs(opened.y - before.y)).toBeLessThan(0.5);
    const bounds = await menu.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);

    await popular.press('ArrowDown');
    await expect(rating).toBeFocused();
    await rating.press('Enter');
    await expect(sort).toHaveText('По рейтингу');
    await expect(sort).toBeFocused();
    await expect(menu).toBeHidden();
    await expect(arrow).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
    await sort.press('Space');
    await expect(rating).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(sort).toBeFocused();

    await sort.click();
    await menu.getByRole('menuitemradio', { name: 'По названию' }).click();
    await expect(sort).toHaveText('По названию');
    await sort.click();
    await page.getByRole('heading', { name: 'Все фильмы' }).click();
    await expect(menu).toBeHidden();
  });
}
