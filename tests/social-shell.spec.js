import { expect, test } from '@playwright/test';

const launcher = page => page.getByRole('button', { name: /^События(?:[: ]|$)/ });

for (const width of [320, 768, 1440]) {
  test(`profile keeps the original header and separate widget at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/profile.html');
    const header = page.locator('#topbar');
    await expect(header.getByRole('link', { name: 'MovieTG — на главную' })).toBeVisible();
    await expect(header.getByRole('link', { name: /^Открыть профиль/ })).toBeVisible();
    await expect(header.getByRole('button', { name: 'Поиск фильмов' })).toBeVisible();
    await expect(header.locator('#searchToggle')).not.toContainText('Найти фильм');
    const desktop = header.getByRole('navigation', { name: 'Основная навигация' });
    const mobile = page.getByRole('navigation', { name: 'Мобильная навигация' });
    const navigation = width > 1024 ? desktop : mobile;
    await expect(navigation).toBeVisible();
    await expect(width > 1024 ? mobile : desktop).toBeHidden();
    expect((await page.locator('#main').boundingBox()).x).toBe(0);
    await expect(page.locator('.social-navrail, .social-nav')).toHaveCount(0);

    const toggle = launcher(page);
    await expect(toggle).toHaveAccessibleName('События: 1');
    await toggle.click();
    const panel = page.getByRole('region', { name: 'Ваш круг' });
    const close = panel.getByRole('button', { name: 'Закрыть события' });
    await expect(close).toBeFocused();
    const bounds = await panel.boundingBox();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
    expect(bounds.y + bounds.height).toBeLessThan(await toggle.evaluate(el => el.getBoundingClientRect().top));
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
    await expect(toggle).toBeFocused();
    await toggle.click();
    await page.locator('#searchToggle').click();
    await expect(panel).toBeHidden();
    await expect(page.locator('#searchPanel')).toHaveClass(/is-open/);
    await page.keyboard.press('Escape');
    await expect(navigation).not.toHaveAttribute('inert');
    await navigation.getByRole('link', { name: 'Друзья', exact: true }).click();
    await expect(page).toHaveURL(/friends\.html$/);
  });
}

for (const width of [375, 768, 1440]) {
  test(`friends navigation stays inside the page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/friends.html');
    const tabs = page.locator('#main').getByRole('group', { name: 'Разделы друзей и подписчиков' });
    const panel = page.getByRole('region', { name: 'Друзья', exact: true });
    const navBounds = await tabs.boundingBox();
    const panelBounds = await panel.boundingBox();
    if (width >= 768) expect(navBounds.x + navBounds.width).toBeLessThan(panelBounds.x);
    else expect(navBounds.y + navBounds.height).toBeLessThanOrEqual(panelBounds.y);
    await tabs.getByRole('button', { name: 'Поиск людей' }).click();
    await page.getByRole('searchbox', { name: 'Поиск людей' }).fill('артем');
    await expect(page.getByRole('link', { name: '@artem_g' })).toBeVisible();
  });
}

test('widget follows the current demo account and uses actual requests', async ({ page }) => {
  await page.goto('/catalog.html');
  await launcher(page).click();
  const panel = page.locator('#socialWidget');
  await panel.getByRole('link', { name: /Заявки в друзья/ }).click();
  await expect(page).toHaveURL(/friends\.html\?section=requests$/);
  await page.getByRole('button', { name: 'Принять заявку' }).click();
  await expect(launcher(page)).toHaveAccessibleName('События');
  await launcher(page).click();
  await expect(panel.getByRole('link', { name: /Заявки в друзья/ })).toHaveText(/Нет новых/);
  await expect(panel.locator('a[href="friends.html?user=anya"]')).toBeVisible();
});

test('guest can open login from the widget without exposing notifications', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/index.html');
  await page.locator('footer [data-guest]').click();
  const toggle = launcher(page);
  await expect(toggle).toHaveAccessibleName('События');
  await toggle.click();
  const panel = page.locator('#socialWidget');
  await expect(panel.getByRole('link', { name: /Заявки/ })).toHaveCount(0);
  await panel.getByRole('button', { name: 'Войти', exact: true }).click();
  await expect(panel).toBeHidden();
  const modal = page.locator('#authModal');
  await expect(modal).toHaveAttribute('aria-hidden', 'false');
  await modal.getByRole('button', { name: 'Закрыть', exact: true }).click();
  await expect(toggle).toBeFocused();
});
