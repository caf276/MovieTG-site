import { expect, test } from '@playwright/test';

for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 655 }, { width: 1440, height: 1050 }]) {
  test(`room layout stays stable at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/room.html');
    await page.evaluate(() => document.fonts.ready);
    const layout = () => page.evaluate(() => Object.fromEntries(
      ['#chatPanel', '#chatBody', '#chatForm', '#settingsToggle', '#settingsBody', '#player', '.roomdetails']
        .map(selector => {
          const { top, bottom, left, width, height } = document.querySelector(selector).getBoundingClientRect();
          return [selector, [top + scrollY, bottom + scrollY, left, width, height]];
        }),
    ));
    const chat = rects => ['#chatPanel', '#chatBody', '#chatForm'].map(selector => rects[selector]);
    const before = await layout();
    const settings = page.locator('#settingsToggle');
    await settings.click();
    await expect(settings).toHaveAttribute('aria-expanded', 'true');
    await expect.poll(async () => (await layout())['#settingsBody'][4]).toBeGreaterThan(100);
    const expanded = await layout();
    expect.soft(chat(expanded), 'settings do not move or shrink chat').toEqual(chat(before));
    expect.soft(expanded['#settingsBody'][0]).toBeGreaterThanOrEqual(before['#settingsToggle'][1] - 1);
    await settings.click();
    await expect(settings).toHaveAttribute('aria-expanded', 'false');
    const people = page.locator('.roompeople');
    await people.click();
    expect.soft(chat(await layout()), 'roster does not move or shrink chat').toEqual(chat(before));
    await expect(page.locator('#membersList')).toBeVisible();
    await page.locator('#membersList').press('Escape');
    await expect(people).toBeFocused();
    await expect(page.locator('#membersList')).not.toBeVisible();
    const final = await layout();
    expect.soft(final['.roomdetails'][0] - final['#player'][1], 'film card directly below player').toBeLessThanOrEqual(17);
    expect(final['.roomdetails'][0]).toBeGreaterThanOrEqual(final['#player'][1]);
  });
}
