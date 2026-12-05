import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
  test(`switch film in place at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/room.html?film=dune-2&room=0123456789abcdef');
    const url = page.url();
    await page.locator('#chatInput').fill('До смены фильма');
    await page.locator('.chat__send').click();
    const change = page.getByRole('button', { name: 'Сменить фильм' });
    await change.click();
    const dialog = page.getByRole('dialog', { name: 'Сменить фильм' });
    const search = dialog.getByRole('searchbox');
    await expect(search).toBeFocused();
    await expect(dialog.getByRole('button', { name: /Сейчас в комнате/ })).toBeDisabled();
    await search.fill('неизвестный фильм 123');
    await expect(dialog.getByText('Ничего не нашлось', { exact: false })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(change).toBeFocused();
    await change.click();
    await expect(search).toHaveValue('');
    await search.fill('INCEPTION');
    await dialog.getByRole('button', { name: /Начало/ }).click();
    await expect(dialog).not.toBeVisible();
    await expect(page).toHaveURL(url);
    await expect(page.locator('#roomTitle')).toHaveText('Дюна: Часть вторая');
    await expect(page.locator('#sideTitle')).toHaveText('Начало');
    await expect(page.locator('#playerArt')).toHaveAttribute('src', /inception\.jpg$/);
    await expect(page.locator('#roomFilmDuration')).toHaveText('02:28:00');
    await expect(page.locator('#scrub')).toHaveAttribute('aria-valuenow', '0');
    await expect(page.locator('#bigPlay')).toHaveAccessibleName('Смотреть');
    await expect(page.locator('#chatBody')).toContainText('До смены фильма');
    await expect(page.locator('#chatBody')).toContainText('Фильм сменился: Начало');
    await expect(page.locator('[data-member]')).toHaveCount(1);
    await expect(page.locator('#inviteLink')).toHaveValue(url);
  });
}
