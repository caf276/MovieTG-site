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

test('the ambient beam blends into the background at its lower edge', async ({ page }) => {
  await page.setViewportSize({ width: 1480, height: 1000 });
  await page.goto('/index.html');
  const beam = await page.locator('.ambient__beam').boundingBox();
  const png = await page.screenshot({
    clip: { x: 100, y: Math.round(beam.y + beam.height) - 3, width: 340, height: 6 },
    scale: 'css',
    // Measure the background, not the content or film grain in front of it.
    style: '.page, .grain { visibility: hidden }',
  });
  const jump = await page.evaluate(async src => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height);
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const meanGreen = y => {
      const { data } = context.getImageData(0, y, image.width, 3);
      let sum = 0;
      for (let i = 1; i < data.length; i += 4) sum += data[i];
      return sum / (data.length / 4);
    };
    return Math.abs(meanGreen(0) - meanGreen(3));
  }, `data:image/png;base64,${png.toString('base64')}`);
  expect(jump).toBeLessThan(2);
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
