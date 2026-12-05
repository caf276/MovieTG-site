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
