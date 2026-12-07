import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { FILMS } from '../src/data.js';

const player = 'https://www.youtube-nocookie.com/embed/Way9Dexny3w';
const trailerStage = page => page.locator('.film-trailer__stage');
const trailerFrame = page => trailerStage(page).locator('iframe');

async function stubYouTube(page) {
  await page.route('**/inline-trailers/index.json', route => route.fulfill({ json: {} }));
  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ contentType: 'text/html', body: '<title>Trailer player</title>' }));
  await page.route('https://www.youtube.com/iframe_api', route => route.fulfill({
    contentType: 'application/javascript',
    body: `
      window.trailerCalls = [];
      window.YT = {
        PlayerState: { ENDED: 0, PLAYING: 1 },
        Player: class {
          constructor(frame, { events }) {
            this.frame = frame;
            window.trailerEvent = (name, data) => events[name]({ target: this, data });
            setTimeout(() => events.onReady({ target: this }));
          }
          mute() { trailerCalls.push('mute'); }
          unMute() { trailerCalls.push('unMute'); }
          playVideo() { trailerCalls.push('playVideo'); }
          destroy() { this.frame.remove(); trailerCalls.push('destroy'); }
        },
      };
      window.onYouTubeIframeAPIReady();
    `,
  }));
}

test('Dune autoplays the bundled demo with its own ambient still', async ({ page }) => {
  await page.goto('/film.html?film=dune-2');
  const video = page.locator('.film-detail__art video');
  await expect(video).toHaveAttribute('src', /\/inline-trailers\/dune-2-demo\.mp4$/);
  await expect(video).toHaveJSProperty('muted', true);
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeGreaterThan(.1);
  await expect(page.getByText('Деморолик · не кадры из фильма', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Включить звук трейлера' })).toHaveCount(0);
  const still = await page.locator('.film-page__ambient').evaluate(el => getComputedStyle(el, '::before').backgroundImage);
  expect(still).toContain('/inline-trailers/dune-2-demo.webp');
  await expect(trailerFrame(page)).toHaveCount(0);
});

for (const width of [390, 1440]) {
  test(`self-hosted trailer replaces the poster inside the same mask at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const youtube = [];
    await page.route(/youtube(?:-nocookie)?\.com/, route => {
      youtube.push(route.request().url());
      return route.abort();
    });
    await page.route('**/inline-trailers/index.json', route => route.fulfill({ json: { 'dune-2': 'trailer-test.webm' } }));
    await page.route('**/inline-trailers/trailer-test.webm', route => route.fulfill({
      contentType: 'video/webm',
      path: fileURLToPath(new URL('./fixtures/trailer-test.webm', import.meta.url)),
    }));
    await page.goto('/film.html?film=dune-2');
    const art = page.locator('.film-detail__art');
    const poster = art.locator('img');
    const video = art.locator('video');
    await expect(video).toHaveJSProperty('muted', true);
    await expect.poll(() => video.evaluate(el => el.currentTime)).toBeGreaterThan(.1);
    await expect(art).toHaveCSS('mask-image', /linear-gradient/);
    await expect(video).toHaveCSS('opacity', '1');
    await expect(video).toHaveCSS('object-fit', 'cover');
    expect(await video.boundingBox()).toEqual(await poster.boundingBox());
    expect(youtube).toEqual([]);
    await page.getByRole('button', { name: 'Включить звук трейлера' }).click();
    await expect(video).toHaveJSProperty('muted', false);
    await page.getByRole('button', { name: 'Вернуть постер' }).click();
    await expect(video).toHaveJSProperty('paused', true);
    await expect(video).toHaveCSS('opacity', '0');
    await expect(poster).toBeVisible();
    expect(await page.pageErrors()).toEqual([]);
  });
}

test('falls back to the YouTube player when the registered video file is missing', async ({ page }) => {
  await stubYouTube(page);
  await page.route('**/inline-trailers/index.json', route => route.fulfill({ json: { 'dune-2': 'missing.mp4' } }));
  await page.route('**/inline-trailers/missing.mp4', route => route.fulfill({ status: 404 }));
  await page.goto('/film.html?film=dune-2');
  await expect.poll(() => page.evaluate(() => window.trailerCalls)).toEqual(['mute', 'playVideo']);
  await expect(page.locator('.film-detail__art video')).toHaveCount(0);
  await expect(page.locator('.film-detail__art img')).toBeVisible();
  await page.evaluate(() => window.trailerEvent('onStateChange', 1));
  await expect(trailerStage(page)).toHaveCSS('opacity', '1');
});

test('starts muted in the poster scene and keeps the poster until playback', async ({ page }) => {
  await stubYouTube(page);
  await page.goto('/film.html?film=dune-2');
  const frame = trailerFrame(page);
  const poster = page.locator('.film-detail__art img');
  await expect(poster).toBeVisible();
  const initialArt = await poster.boundingBox();
  await expect(frame).toHaveAttribute('title', 'Трейлер: Дюна: Часть вторая');
  const url = new URL(await frame.getAttribute('src'));
  expect(url.origin + url.pathname).toBe(player);
  expect(url.searchParams.get('playsinline')).toBe('1');
  await expect.poll(() => page.evaluate(() => window.trailerCalls)).toEqual(['mute', 'playVideo']);
  await expect(trailerStage(page)).toHaveCSS('opacity', '0');
  await expect(page.locator('.film-page__ambient')).not.toHaveClass(/is-trailer/);
  await page.evaluate(() => window.trailerEvent('onStateChange', 1));
  await expect(trailerStage(page)).toHaveCSS('opacity', '1');
  await expect(page.locator('.film-page__ambient')).toHaveClass(/is-trailer/);
  await expect(page.locator('.film-detail__art')).toHaveCSS('mask-image', /linear-gradient/);
  expect(await poster.boundingBox()).toEqual(initialArt);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
});

test('lets viewers enable sound and return to the poster from the keyboard', async ({ page }) => {
  await stubYouTube(page);
  await page.goto('/film.html?film=dune-2');
  await expect.poll(() => page.evaluate(() => window.trailerCalls)).toEqual(['mute', 'playVideo']);
  await page.evaluate(() => window.trailerEvent('onStateChange', 1));
  const sound = page.getByRole('button', { name: 'Включить звук трейлера' });
  await sound.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.trailerCalls.at(-1))).toBe('unMute');
  await expect(page.getByRole('button', { name: 'Выключить звук трейлера' })).toBeFocused();
  const playback = page.getByRole('button', { name: 'Вернуть постер' });
  await playback.focus();
  await page.keyboard.press('Enter');
  await expect(trailerFrame(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Смотреть трейлер' })).toBeFocused();
  await expect(page.locator('.film-page__ambient')).not.toHaveClass(/is-trailer/);
  await page.getByRole('button', { name: 'Смотреть трейлер' }).click();
  await expect.poll(() => page.evaluate(() => window.trailerCalls.slice(-3))).toEqual(['destroy', 'mute', 'playVideo']);
  expect(await page.pageErrors()).toEqual([]);
});

test('keeps the poster and offers the source if autoplay is blocked', async ({ page }) => {
  await stubYouTube(page);
  await page.goto('/film.html?film=dune-2');
  await expect.poll(() => page.evaluate(() => window.trailerCalls)).toEqual(['mute', 'playVideo']);
  await page.evaluate(() => window.trailerEvent('onAutoplayBlocked'));
  await expect(trailerFrame(page)).toHaveCount(0);
  await expect(page.locator('.film-detail__art img')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Открыть трейлер на YouTube' })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=Way9Dexny3w');
});

test('does not autoplay when reduced motion is enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await stubYouTube(page);
  await page.goto('/film.html?film=dune-2');
  const launch = page.getByRole('button', { name: 'Смотреть трейлер' });
  await expect(launch).toBeVisible();
  await expect(trailerFrame(page)).toHaveCount(0);
  await launch.click();
  await expect.poll(() => page.evaluate(() => window.trailerCalls)).toEqual(['mute', 'playVideo']);
  await page.evaluate(() => window.trailerEvent('onStateChange', 1));
  await expect(trailerStage(page)).toHaveCSS('opacity', '1');
  const duration = await trailerStage(page).evaluate(el => getComputedStyle(el).transitionDuration);
  expect(Number.parseFloat(duration)).toBeLessThan(.001);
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
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/film.html?film=inception');
  await expect(page.getByRole('button', { name: 'Смотреть трейлер' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Фильмы серии' })).toHaveCount(0);
  await page.goto('/film.html?film=missing');
  await expect(page.getByRole('heading', { name: 'Фильм не найден' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Смотреть трейлер' })).toHaveCount(0);
  await expect(page.getByRole('region', { name: 'Фильмы серии' })).toHaveCount(0);
});

for (const width of [320, 390, 834, 1440]) {
  test(`inline trailer and series fit a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await stubYouTube(page);
    await page.goto('/film.html?film=dune-2');
    await expect.poll(() => page.evaluate(() => window.trailerCalls)).toEqual(['mute', 'playVideo']);
    await page.evaluate(() => window.trailerEvent('onStateChange', 1));
    const frame = trailerFrame(page);
    await expect(frame).toBeInViewport();
    const [playerBounds, art, title] = await Promise.all([
      frame.boundingBox(), page.locator('.film-detail__art img').boundingBox(), page.locator('#filmTitle').boundingBox(),
    ]);
    expect(playerBounds.height).toBeGreaterThanOrEqual(200);
    expect(playerBounds.width).toBeGreaterThanOrEqual(200);
    expect(playerBounds.x).toBeGreaterThanOrEqual(art.x);
    expect(playerBounds.y).toBeGreaterThanOrEqual(art.y);
    expect(playerBounds.x + playerBounds.width).toBeLessThanOrEqual(Math.min(width, art.x + art.width));
    expect(playerBounds.y + playerBounds.height).toBeLessThanOrEqual(art.y + art.height);
    if (width <= 680) expect(playerBounds.y + playerBounds.height).toBeLessThanOrEqual(title.y);
    await expect(page.getByRole('button', { name: 'Вернуть постер' })).toBeVisible();
    const series = page.getByRole('region', { name: 'Фильмы серии' });
    await expect(series).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}
