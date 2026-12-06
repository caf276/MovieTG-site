import { expect, test } from '@playwright/test';

async function openMenu(page, id) {
  const trigger = page.locator(`#${id}`);
  const menu = page.locator(`#${id}-options`);
  const arrow = trigger.locator('.choice-menu__arrow');
  await expect(arrow).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(menu).toBeVisible();
  await expect(arrow).toHaveCSS('transform', 'matrix(-1, 0, 0, -1, 0, 0)');
  const geometry = await arrow.evaluate(el => {
    const glyph = el.getBoundingClientRect();
    const button = el.closest('button').getBoundingClientRect();
    return Math.abs(glyph.top + glyph.height / 2 - button.top - button.height / 2);
  });
  expect(geometry).toBeLessThan(0.5);
  return { trigger, menu, option: name => menu.getByRole('menuitemradio', { name, exact: true }) };
}

for (const width of [320, 1440]) {
  test(`both year menus stay usable in scrollable filters at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto('/catalog.html');
    if (width === 320) await page.locator('#filtersOpen').click();
    const from = await openMenu(page, 'yearFrom');
    const metrics = await from.menu.evaluate(el => {
      const rect = el.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right,
        scrollable: el.scrollHeight > el.clientHeight, hit: el.contains(document.elementFromPoint(rect.x + 12, rect.y + 20)) };
    });
    expect(metrics).toMatchObject({ scrollable: true, hit: true });
    expect(metrics.top).toBeGreaterThanOrEqual(0);
    expect(metrics.left).toBeGreaterThanOrEqual(0);
    expect(metrics.right).toBeLessThanOrEqual(width);
    expect(metrics.bottom).toBeLessThanOrEqual(640);
    await page.keyboard.press('End');
    expect(await from.menu.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
    await page.keyboard.press('Escape');
    await expect(from.menu).toBeHidden();
    await expect(from.trigger).toBeFocused();
    if (width === 320) await expect(page.locator('#filters')).toHaveClass(/is-open/);

    const lower = await openMenu(page, 'yearFrom');
    await lower.option('2022').click();
    await expect(lower.trigger).toHaveText('2022');
    const upper = await openMenu(page, 'yearTo');
    await expect(upper.option('2021')).toHaveCount(0);
    await upper.option('2023').click();
    await expect(upper.trigger).toHaveText('2023');
    await expect(lower.trigger).toHaveText('2022');
    const grid = page.locator('#catalogGrid');
    await expect(grid.locator('a[href*="oppenheimer"]').first()).toBeVisible();
    await expect(grid.locator('a[href*="dune-2"]')).toHaveCount(0);
    await expect(grid.locator('a[href$="film=dune"]')).toHaveCount(0);

    await openMenu(page, 'yearFrom');
    await expect(lower.option('2024')).toHaveCount(0);
    await lower.option('2023').click();
    await expect(lower.trigger).toHaveText('2023');
    await expect(upper.trigger).toHaveText('2023');

    await openMenu(page, 'yearTo');
    await upper.option('по любой').click();
    await expect(lower.trigger).toHaveText('2023');
    await expect(grid.getByRole('link', { name: 'Дюна: Часть вторая', exact: true })).toBeVisible();
    await page.locator('#resetFilters').click();
    await expect(lower.trigger).toHaveText('с любого');
    await expect(upper.trigger).toHaveText('по любой');

    await openMenu(page, 'yearTo');
    await upper.option('2024').click();
    await openMenu(page, 'yearFrom');
    await lower.option('2023').click();
    await expect(lower.trigger).toHaveText('2023');
    await expect(upper.trigger).toHaveText('2024');
  });
}

test('global search sorts results and Escape closes the nested menu first', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/index.html');
  await page.locator('#searchToggle').click();
  await expect(page.locator('#searchInput')).toBeFocused();
  const firstResult = page.locator('#searchResults .film__title').first();
  await expect(firstResult).toHaveText('Дюна: Часть вторая');
  const search = await openMenu(page, 'searchSort');
  await search.option('По рейтингу').click();
  await expect(search.trigger).toHaveText('По рейтингу');
  await expect(firstResult).toHaveText('Властелин колец: Братство Кольца');
  await openMenu(page, 'searchSort');
  await page.keyboard.press('Escape');
  await expect(search.menu).toBeHidden();
  await expect(page.locator('#searchPanel')).toHaveClass(/is-open/);
  await page.keyboard.press('Escape');
  await expect(page.locator('#searchPanel')).not.toHaveClass(/is-open/);
});

test('profile title saves and the UI kit uses the product dropdown', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/profile.html');
  await page.locator('#editBtn').click();
  const title = await openMenu(page, 'editTitle');
  await title.option('Первый ряд').click();
  await page.locator('#saveProfile').click();
  await page.reload();
  await expect(page.locator('.profile-tags [data-title]')).toHaveText('Первый ряд');

  await page.goto('/components.html');
  const sample = await openMenu(page, 'k4');
  await sample.option('По дате выхода').click();
  await expect(sample.trigger).toHaveText('По дате выхода');
});

test('room disclosure chevrons rotate without moving', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/room.html');
  for (const [trigger, icon] of [['.roompeople', '.roompeople__chevron'], ['#settingsToggle', '.settings__chev']]) {
    const control = page.locator(trigger);
    const glyph = control.locator(icon);
    await control.scrollIntoViewIfNeeded();
    const center = () => glyph.evaluate(el => {
      const glyph = el.getBoundingClientRect();
      const parent = el.closest('summary, button').getBoundingClientRect();
      return [glyph.x + glyph.width / 2 - parent.x, glyph.y + glyph.height / 2 - parent.y];
    });
    const before = await center();
    await expect(glyph).toHaveCSS('transition-property', 'transform');
    await control.click();
    await expect(glyph).toHaveCSS('transform', 'matrix(-1, 0, 0, -1, 0, 0)');
    const after = await center();
    expect(Math.abs(after[0] - before[0])).toBeLessThan(0.5);
    expect(Math.abs(after[1] - before[1])).toBeLessThan(0.5);
    await control.click();
  }
});
