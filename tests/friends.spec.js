import { expect, test } from '@playwright/test';

const account = page => page.getByRole('button', { name: /^Демо-аккаунт:/ });
const nicknames = { nika: 'nika.frames', artem: 'artem_g', anya: 'anya.watch', maks: 'maks_kadr' };
async function switchAccount(page, id) {
  await account(page).click();
  await page.getByRole('menuitemradio', { name: `@${nicknames[id]}`, exact: true }).click();
  await expect(account(page)).toHaveText(`@${nicknames[id]}`);
}
const section = (page, name) => page.getByRole('button', { name: new RegExp(`^${name}(?: |$)`) }).first();
const person = (page, nick) => page.getByRole('listitem').filter({ has: page.getByRole('link', { name: `@${nick}`, exact: true }) });

async function find(page, query) {
  await section(page, 'Поиск людей').click();
  await page.getByRole('searchbox').fill(query);
}

test('заявка видна получателю; принятие и удаление меняют списки обеих сторон', async ({ page }) => {
  await page.goto('/friends.html');
  await find(page, 'артем');
  const artem = person(page, 'artem_g');
  await artem.getByRole('button', { name: 'Добавить в друзья', exact: true }).click();
  await section(page, 'Заявки').click();
  await expect(artem.getByRole('button', { name: 'Отозвать заявку' })).toBeVisible();
  await switchAccount(page, 'artem');
  await section(page, 'Заявки').click();
  await person(page, 'nika.frames').getByRole('button', { name: 'Принять заявку' }).click();
  await section(page, 'Друзья').click();
  await expect(person(page, 'nika.frames')).toBeVisible();
  await switchAccount(page, 'nika');
  await page.reload();
  await expect(artem).toBeVisible();
  await artem.getByRole('button', { name: 'Удалить из друзей' }).click();
  await expect(artem).toHaveCount(0);
  await switchAccount(page, 'artem');
  await expect(person(page, 'nika.frames')).toHaveCount(0);
});

test('исходящую заявку можно отозвать, а входящую отклонить', async ({ page }) => {
  await page.goto('/friends.html');
  await find(page, '@artem_g');
  const artem = person(page, 'artem_g');
  await artem.getByRole('button', { name: 'Добавить в друзья' }).click();
  await artem.getByRole('button', { name: 'Отозвать заявку' }).click();
  await expect(artem.getByRole('button', { name: 'Добавить в друзья' })).toBeVisible();
  await section(page, 'Заявки').click();
  const anya = person(page, 'anya.watch');
  await anya.getByRole('button', { name: 'Отклонить заявку' }).click();
  await expect(anya).toHaveCount(0);
  await switchAccount(page, 'anya');
  await section(page, 'Заявки').click();
  await expect(person(page, 'nika.frames')).toHaveCount(0);
});

test('подписка из публичного профиля односторонняя и сохраняется', async ({ page }) => {
  await page.goto('/friends.html');
  await find(page, '@ARTEM_G');
  await person(page, 'artem_g').getByRole('link', { name: '@artem_g' }).click();
  await expect(page.getByRole('heading', { name: 'Артём Гущин' })).toBeVisible();
  await page.getByRole('button', { name: 'Подписаться', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Отписаться', exact: true })).toBeVisible();
  await page.goto('/friends.html?section=following');
  await expect(person(page, 'artem_g')).toBeVisible();
  await switchAccount(page, 'artem');
  await section(page, 'Подписчики').click();
  await expect(person(page, 'nika.frames')).toBeVisible();
  await section(page, 'Друзья').click();
  await expect(person(page, 'nika.frames')).toHaveCount(0);
  await switchAccount(page, 'nika');
  await section(page, 'Подписки').click();
  await person(page, 'artem_g').getByRole('button', { name: 'Отписаться', exact: true }).click();
  await expect(person(page, 'artem_g')).toHaveCount(0);
});

test('приглашение из комнаты можно открыть от лица друга', async ({ page }) => {
  await page.goto('/room.html?film=arrival&room=0123456789abcdef');
  const roomUrl = page.url();
  const chat = page.locator('#chatInput');
  await chat.fill('Сообщение ещё не отправлено');
  const trigger = page.getByRole('button', { name: 'Пригласить друзей', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Пригласить друзей' });
  const search = dialog.getByRole('searchbox', { name: 'Найти друга' });
  await expect(search).toBeFocused();
  await search.fill('неизвестный');
  await expect(dialog.getByText('Никого не нашли. Попробуйте другое имя или ник.')).toBeVisible();
  await search.fill('@MAKS_KADR');
  await dialog.getByRole('button', { name: 'Пригласить: Максим Орлов' }).click();
  await expect(dialog.getByRole('status')).toHaveText('Приглашение отправлено: @maks_kadr');
  await expect(dialog.getByRole('button', { name: 'Приглашение отправлено: Максим Орлов' })).toBeDisabled();
  await expect(page).toHaveURL(roomUrl);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(chat).toHaveValue('Сообщение ещё не отправлено');
  await trigger.click();
  await expect(dialog.getByRole('button', { name: 'Приглашение отправлено: Максим Орлов' })).toBeDisabled();
  await dialog.getByRole('button', { name: 'Закрыть приглашения' }).click();
  await page.goto('/friends.html');
  await switchAccount(page, 'maks');
  await page.getByRole('button', { name: 'События: 1' }).click();
  const invitations = page.locator('#socialWidget').getByRole('link', { name: /Приглашения в комнаты/ });
  await expect(invitations).toHaveText(/1$/);
  await invitations.click();
  await page.getByRole('link', { name: 'Открыть комнату' }).click();
  await expect(page).toHaveURL(/room\.html\?film=arrival&room=0123456789abcdef$/);
  await expect(page.getByRole('heading', { name: 'Прибытие', exact: true }).first()).toBeVisible();
});

test('на телефоне окно приглашения закрывается по фону и не показывает посторонних', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/room.html');
  const trigger = page.getByRole('button', { name: 'Пригласить друзей', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Пригласить друзей' });
  const bounds = await dialog.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(360);
  await dialog.getByRole('searchbox').fill('Артём');
  await expect(dialog.getByRole('listitem')).toHaveCount(0);
  await page.mouse.click(2, 2);
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('на телефоне раздел доступен из профиля, а гость может только искать людей', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/profile.html');
  await page.getByRole('link', { name: '2 друзей' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Друзья и подписчики' })).toBeVisible();
  await page.getByRole('button', { name: 'Гостевой вид' }).click();
  await expect(page.getByRole('button', { name: 'Войти в аккаунт' })).toBeVisible();
  await expect(account(page)).toHaveCount(0);
  await page.getByRole('searchbox').fill('соловьева');
  await expect(person(page, 'vera.kino')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Подписаться', exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
