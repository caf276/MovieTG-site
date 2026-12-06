import { expect, test } from '@playwright/test';
import { FILMS } from '../src/data.js';

const player = 'https://www.youtube-nocookie.com/embed/Way9Dexny3w';

test('opens the hero trailer from the keyboard and unloads it when dismissed', async ({ page }) => {
  const requests = [];
  await page.route(/youtube(?:-nocookie)?\.com|ytimg\.com/, route => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: 'text/html', body: '<title>Trailer player</title>' });
  });

  await page.goto('/film.html?film=dune-2');
  const launch = page.getByRole('article', { name: 'Дюна: Часть вторая' }).getByRole('button', { name: 'Смотреть трейлер' });
  const trailer = page.getByRole('dialog', { name: 'Трейлер: Дюна: Часть вторая' });
  await expect(launch).toBeInViewport();
  await expect(trailer).toBeHidden();
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(requests).toEqual([]);

  await page.getByRole('link', { name: 'В каталог', exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(launch).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(trailer).toBeVisible();
  const frame = trailer.locator('iframe');
  await expect(frame).toHaveAttribute('title', 'Трейлер: Дюна: Часть вторая');
  const url = new URL(await frame.getAttribute('src'));
  expect(url.origin + url.pathname).toBe(player);
  await expect.poll(() => requests.length).toBe(1);
  await expect(trailer.getByRole('link', { name: 'Открыть на YouTube' })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=Way9Dexny3w');

  const close = trailer.getByRole('button', { name: 'Закрыть плеер' });
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trailer).toBeHidden();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(launch).toBeFocused();

  await launch.click();
  await expect(trailer).toBeVisible();
  await close.click();
  await expect(trailer).toBeHidden();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(launch).toBeFocused();
});

test('every catalog film has its own trailer link and local preview', async ({ request }) => {
  const { TRAILERS } = await import('../src/film-extras.js');
  const ids = FILMS.map(film => [film.id, TRAILERS[film.id]]);
  expect(ids.filter(([, id]) => !/^[\w-]{11}$/.test(id))).toEqual([]);
  expect(new Set(ids.map(([, id]) => id)).size).toBe(FILMS.length);
  const missing = (await Promise.all(ids.map(async ([id]) => {
    const response = await request.head(`/assets/trailers/${id}.webp`);
    return response.ok() && response.headers()['content-type'] === 'image/webp' ? null : id;
  }))).filter(Boolean);
  expect(missing).toEqual([]);
});

test('linked installments navigate both ways without labeling the original a prequel', async ({ page }) => {
  await page.goto('/film.html?film=dune-2');
  let series = page.getByRole('region', { name: 'Фильмы серии' });
  await expect(series.getByRole('heading', { name: 'Предыдущие части' })).toBeVisible();
  await expect(series.getByRole('heading', { name: 'Приквелы' })).toHaveCount(0);
  await series.getByRole('link', { name: /Дюна.*2021/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Дюна', exact: true })).toBeVisible();
  series = page.getByRole('region', { name: 'Фильмы серии' });
  await expect(series.getByRole('heading', { name: 'Сиквелы' })).toBeVisible();
  await series.getByRole('link', { name: /Дюна: Часть вторая.*2024/ }).click();
  await expect(page).toHaveURL(/film=dune-2$/);
});

test('a prequel follows story chronology, not release dates', async ({ page }) => {
  await page.goto('/film.html?film=fury-road');
  const series = page.getByRole('region', { name: 'Фильмы серии' });
  await expect(series.getByRole('heading', { name: 'Приквелы' })).toBeVisible();
  await series.getByRole('link', { name: /Фуриоса.*2024/ }).click();
  await expect(series.getByRole('heading', { name: 'Сиквелы' })).toBeVisible();
  await expect(series.getByRole('link', { name: /Дорога ярости.*2015/ })).toHaveAttribute('href', 'film.html?film=fury-road');
});

test('standalone and unknown films do not show empty series panels', async ({ page }) => {
  await page.goto('/film.html?film=inception');
  await expect(page.getByRole('button', { name: 'Смотреть трейлер' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Фильмы серии' })).toHaveCount(0);
  await page.goto('/film.html?film=missing');
  await expect(page.getByRole('heading', { name: 'Фильм не найден' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Смотреть трейлер' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Фильмы серии' })).toHaveCount(0);
});

for (const width of [320, 390, 1440]) {
  test(`trailer and series fit a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/film.html?film=dune-2');
    const launch = page.getByRole('button', { name: 'Смотреть трейлер' });
    const poster = page.locator('.film-detail__art img');
    await expect(launch).toBeInViewport();
    const [button, art] = await Promise.all([launch.boundingBox(), poster.boundingBox()]);
    expect(button.x).toBeGreaterThanOrEqual(art.x);
    expect(button.y).toBeGreaterThanOrEqual(art.y);
    expect(button.x + button.width).toBeLessThanOrEqual(art.x + art.width);
    expect(button.y + button.height).toBeLessThanOrEqual(art.y + art.height);
    expect(button.height).toBeGreaterThanOrEqual(44);
    const series = page.getByRole('region', { name: 'Фильмы серии' });
    await expect(series).toBeVisible();
    expect(await series.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: '' }));
    await launch.click();
    const trailer = page.getByRole('dialog');
    await expect(trailer).toBeVisible();
    const playerBounds = await trailer.locator('iframe').boundingBox();
    expect(playerBounds.height).toBeGreaterThanOrEqual(200);
    expect(playerBounds.width).toBeGreaterThanOrEqual(200);
    expect(playerBounds.x + playerBounds.width).toBeLessThanOrEqual(width);
  });
}
