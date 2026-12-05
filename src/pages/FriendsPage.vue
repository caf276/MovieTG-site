<script setup>
import { computed, nextTick, ref } from 'vue';
import { icon, params, session, toast } from '../shared.js';
import ChoiceMenu from '../components/ChoiceMenu.vue';
import {
  accountIds, changeFriendship, connections, dismissInvitation, friendship, hasInvitation,
  invitationsFor, isAccount, isFollowing, roomTarget, sendInvitation, socialAccount,
  socialUser, switchSocialAccount, toggleFollowing,
} from '../social.js';

const sections = [
  { key: 'friends', label: 'Друзья', icon: 'users' }, { key: 'followers', label: 'Подписчики', icon: 'user' },
  { key: 'following', label: 'Подписки', icon: 'star' }, { key: 'requests', label: 'Заявки', icon: 'plus' },
  { key: 'invites', label: 'Приглашения', icon: 'film' }, { key: 'search', label: 'Поиск людей', icon: 'search' },
];
const emptyCopy = {
  friends: 'Здесь появятся люди, с которыми вы добавите друг друга в друзья.',
  followers: 'Здесь появятся люди, которые на вас подпишутся.',
  following: 'Подпишитесь на кого-нибудь в поиске или в профиле.',
  incoming: 'Никто пока не отправил вам заявку.',
  outgoing: 'У вас нет заявок, которые ждут ответа.',
  invites: 'Здесь появятся приглашения друзей на совместный просмотр.',
};
const friendshipActions = {
  none: [['request', 'Добавить в друзья', 'primary']],
  friend: [['remove', 'Удалить из друзей', 'quiet']],
  incoming: [['accept', 'Принять заявку', 'primary'], ['decline', 'Отклонить заявку', 'quiet']],
  outgoing: [['cancel', 'Отозвать заявку', 'ghost']],
};
const confirmations = {
  request: 'Заявка отправлена', accept: 'Заявка принята', decline: 'Заявка отклонена',
  cancel: 'Заявка отозвана', remove: 'Пользователь удалён из друзей',
};
const selected = ref(sections.find(section => section.key === params.get('section'))?.key || 'friends');
const current = computed(() => session.guest ? 'search' : selected.value);
const query = ref('');
const searchInput = ref(null);
const heading = ref(null);
const publicId = params.get('user');
const publicUser = computed(() => isAccount(publicId) ? socialUser(publicId) : null);
const target = roomTarget(params.get('film'), params.get('room'));
const inRoomFlow = params.has('invite');
const actor = computed(() => socialAccount.value);
const people = computed(() => accountIds.map(socialUser));
const accountOptions = computed(() => people.value.map(person => ({ value: person.id, label: `@${person.nick}` })));
const lists = computed(() => connections(actor.value));
const invitations = computed(() => invitationsFor(actor.value));
const counts = computed(() => ({
  friends: lists.value.friends.length, followers: lists.value.followers.length,
  following: lists.value.following.length, requests: lists.value.incoming.length,
  invites: invitations.value.length,
}));
const normalize = value => value.trim().toLowerCase().replace(/^@/, '').replaceAll('ё', 'е');
const searchable = computed(() => people.value.filter(person => session.guest || person.id !== actor.value));
function matching(ids) {
  const term = normalize(query.value);
  return searchable.value.filter(person => ids.includes(person.id) &&
    [person.name, person.nick].some(text => normalize(text).includes(term)));
}
const groups = computed(() => current.value === 'requests' ? [
  { key: 'incoming', title: 'Входящие', people: matching(lists.value.incoming) },
  { key: 'outgoing', title: 'Исходящие', people: matching(lists.value.outgoing) },
] : [{ key: current.value, people: matching(current.value === 'search' ? accountIds : (lists.value[current.value] ?? [])) }]);

async function selectSection(key) {
  if (selected.value !== key) query.value = '';
  selected.value = key;
  if (key === 'search') {
    await nextTick();
    searchInput.value?.focus();
  }
}
function changeAccount(id) {
  switchSocialAccount(id);
  query.value = '';
}
async function announce(message) {
  const focused = document.activeElement;
  toast(message);
  await nextTick();
  if (focused && (!focused.isConnected || focused.disabled)) heading.value?.focus({ preventScroll: true });
}
function act(id, action) {
  if (changeFriendship(id, action)) void announce(confirmations[action]);
}
function follow(id) {
  if (toggleFollowing(id)) void announce(isFollowing(actor.value, id) ? 'Вы подписались' : 'Вы отписались');
}
function invite(id) {
  if (sendInvitation(id, target)) void announce('Приглашение отправлено');
}
function dismiss(invite) {
  if (dismissInvitation(invite)) void announce('Приглашение скрыто');
}
</script>

<template>
  <div class="wrap social-page">
    <header class="social-head">
      <div>
        <a v-if="publicId" class="sechead__link" href="friends.html">← Друзья и подписчики</a>
        <h1 ref="heading" tabindex="-1">{{ publicId ? publicUser?.name || 'Пользователь не найден' : 'Друзья и подписчики' }}</h1>
        <p v-if="!publicId">Найдите знакомых и позовите их на совместный просмотр.</p>
        <p v-else-if="publicUser">@{{ publicUser.nick }}</p>
      </div>
      <div v-if="!session.guest" class="social-account">
        <label for="socialAccount">Демо-аккаунт</label>
        <ChoiceMenu id="socialAccount" label="Демо-аккаунт" :model-value="actor" :options="accountOptions" @update:model-value="changeAccount" />
        <small>Проверьте, что видит другой участник.</small>
      </div>
    </header>

    <div v-if="session.guest" class="social-guest">
      <p>Войдите, чтобы добавлять друзей, подписываться и приглашать на просмотр.</p>
      <button class="btn btn--primary btn--sm" type="button" data-auth="login">Войти в аккаунт</button>
    </div>

    <section v-if="publicId" class="social-public" aria-label="Публичный профиль">
      <template v-if="publicUser">
        <span class="avatar"><img :src="`assets/avatars/${publicUser.avatar}.jpg`" alt="" width="64" height="64"></span>
        <div class="social-person__info">
          <h2>{{ publicUser.title }}</h2>
          <p>{{ publicUser.rank }} · уровень {{ publicUser.level }}</p>
          <p>Друзья: {{ connections(publicId).friends.length }} · Подписчики: {{ connections(publicId).followers.length }}</p>
        </div>
        <div v-if="!session.guest && publicId !== actor" class="social-actions">
          <button v-for="[action, label, style] in friendshipActions[friendship(actor, publicId)]" :key="action" class="btn btn--sm" :class="`btn--${style}`" type="button" @click="act(publicId, action)">{{ label }}</button>
          <button class="btn btn--ghost btn--sm" type="button" @click="follow(publicId)">{{ isFollowing(actor, publicId) ? 'Отписаться' : 'Подписаться' }}</button>
          <button v-if="friendship(actor, publicId) === 'friend'" class="btn btn--ghost btn--sm" type="button" :disabled="hasInvitation(actor, publicId, target.href)" @click="invite(publicId)">{{ hasInvitation(actor, publicId, target.href) ? 'Приглашение отправлено' : 'Пригласить в комнату' }}</button>
        </div>
      </template>
      <p v-else>Проверьте ссылку или найдите пользователя по имени или нику.</p>
      <a v-if="!publicUser" class="btn btn--primary btn--sm" href="friends.html?section=search">Поиск людей</a>
    </section>

    <template v-else>
      <div v-if="inRoomFlow && !session.guest" class="social-ticket">
        <span class="social-ticket__icon" v-html="icon('film', 23)"></span>
        <div><small>Приглашение на просмотр</small><strong>{{ target.title }}</strong></div>
        <a class="sechead__link" :href="target.href">Вернуться в комнату</a>
      </div>
      <div class="social-layout" :class="{ 'social-layout--guest': session.guest }">
        <div v-if="!session.guest" class="social-nav" role="group" aria-label="Разделы друзей и подписчиков">
          <button v-for="section in sections" :key="section.key" class="tabs__btn" :class="{ 'is-on': current === section.key }" :aria-pressed="current === section.key" type="button" :title="section.label" @click="selectSection(section.key)">
            <span class="social-nav__icon" aria-hidden="true" v-html="icon(section.icon, 18)"></span>
            <span class="social-nav__label">{{ section.label }}</span><span v-if="counts[section.key] !== undefined" class="tabs__count">{{ counts[section.key] }}</span>
          </button>
        </div>

        <section v-if="current === 'invites'" class="social-content" aria-label="Приглашения в комнаты">
          <ul v-if="invitations.length" class="social-list" role="list">
            <li v-for="item in invitations" :key="`${item.from}:${item.href}`" class="social-person">
              <span class="social-ticket__icon" v-html="icon('film', 23)"></span>
              <div class="social-person__info">
                <strong>{{ item.title }}</strong>
                <p>Приглашает <a :href="`friends.html?user=${item.from}`">@{{ socialUser(item.from).nick }}</a></p>
              </div>
              <div class="social-actions">
                <a class="btn btn--primary btn--sm" :href="item.href">Открыть комнату</a>
                <button class="btn btn--quiet btn--sm" type="button" @click="dismiss(item)">Скрыть приглашение</button>
              </div>
            </li>
          </ul>
          <p v-else class="social-empty">{{ emptyCopy.invites }}</p>
        </section>

        <section v-else class="social-content" :aria-label="sections.find(section => section.key === current)?.label">
          <div class="inputwrap social-search">
            <span v-html="icon('search', 17)"></span>
            <input ref="searchInput" v-model="query" class="input input--icon" type="search" :aria-label="current === 'search' ? 'Поиск людей' : 'Поиск по списку'" placeholder="Имя или @ник" autocomplete="off">
          </div>
          <p class="sr-only" role="status">{{ groups.map(group => `${group.title ? `${group.title}: ` : 'Найдено: '}${group.people.length}`).join('. ') }}</p>
          <div v-for="group in groups" :key="group.key" class="social-group">
            <h2 v-if="group.title">{{ group.title }}</h2>
            <ul v-if="group.people.length" class="social-list" role="list">
              <li v-for="person in group.people" :key="person.id" class="social-person">
                <span class="avatar"><img :src="`assets/avatars/${person.avatar}.jpg`" alt="" width="46" height="46"></span>
                <div class="social-person__info">
                  <strong>{{ person.name }}</strong>
                  <p><a :href="`friends.html?user=${person.id}`">@{{ person.nick }}</a><span v-if="person.title"> · {{ person.title }}</span></p>
                </div>
                <div v-if="!session.guest" class="social-actions">
                  <button v-if="friendship(actor, person.id) === 'friend'" class="btn btn--ghost btn--sm" type="button" :disabled="hasInvitation(actor, person.id, target.href)" @click="invite(person.id)">{{ hasInvitation(actor, person.id, target.href) ? 'Приглашение отправлено' : 'Пригласить в комнату' }}</button>
                  <button v-for="[action, label, style] in friendshipActions[friendship(actor, person.id)]" :key="action" class="btn btn--sm" :class="`btn--${style}`" type="button" @click="act(person.id, action)">{{ label }}</button>
                  <button v-if="current !== 'requests'" class="btn btn--ghost btn--sm" type="button" @click="follow(person.id)">{{ isFollowing(actor, person.id) ? 'Отписаться' : 'Подписаться' }}</button>
                </div>
              </li>
            </ul>
            <div v-else class="social-empty">
              <p>{{ normalize(query) ? 'Никого не нашли. Попробуйте другое имя или ник.' : emptyCopy[group.key] }}</p>
              <button v-if="!normalize(query) && ['friends', 'following'].includes(group.key)" class="btn btn--ghost btn--sm" type="button" @click="selectSection('search')">Найти людей</button>
            </div>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.social-page { max-width: 1160px; padding-block: clamp(24px, 5vw, 64px) 72px; }
.social-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; margin-bottom: 32px; }
.social-head h1 { font: 500 var(--t-h1)/1.2 var(--f-display); margin: 0 0 10px; overflow-wrap: anywhere; }
.social-head h1:focus-visible { outline: none; }
.social-head p, .social-person__info p, .social-empty, .social-guest p { margin: 0; color: var(--text-dim); }
.social-head .sechead__link { margin-bottom: 16px; }
.social-account { flex: 0 1 232px; display: grid; gap: 5px; }
.social-account label { color: var(--text); font-size: var(--t-sm); font-weight: 600; }
.social-account small, .social-ticket small { color: var(--text-dim); font-size: var(--t-xs); }
.social-layout { display: grid; grid-template-columns: 196px minmax(0, 1fr); align-items: start; gap: 18px; }
.social-layout--guest { grid-template-columns: minmax(0, 1fr); }
.social-nav { display: flex; flex-direction: column; gap: 4px; padding: 6px; border: 1px solid var(--line); border-radius: var(--r-md); background: var(--ink-2); }
.social-nav .tabs__btn { border-radius: var(--r-sm); color: var(--text-dim); padding-inline: 10px; }
.social-nav .tabs__count { margin-inline-start: auto; }
.social-nav__icon { display: grid; place-items: center; flex: 0 0 auto; }
.social-nav .tabs__btn.is-on { background: var(--accent-ghost); color: var(--accent); }
.social-nav .tabs__btn::after { display: none; }
.social-content {
  padding: clamp(12px, 2vw, 24px);
  border: 1px solid var(--line);
  border-radius: var(--r-md);
  background: #10141b;
}
.social-search { max-width: 390px; margin-bottom: 14px; }
.social-search > span { position: absolute; inset-inline-start: 14px; top: 50%; transform: translateY(-50%); display: grid; pointer-events: none; color: var(--text-dim); }
.social-group + .social-group { margin-top: 28px; }
.social-group h2, .social-public h2 { font-size: var(--t-h3); margin: 0 0 5px; }
.social-list { list-style: none; margin: 0; padding: 0; }
.social-person, .social-public { display: flex; align-items: center; gap: 14px; padding: 15px 2px; border-bottom: 1px solid var(--line); }
.social-public { align-items: flex-start; padding: 22px; border: 1px solid var(--line-2); border-radius: var(--r-lg); background: var(--ink-2); }
.social-person:last-child { border-bottom: 0; }
.social-person .avatar { width: 46px; height: 46px; flex: 0 0 auto; }
.social-public .avatar { width: 64px; height: 64px; flex: 0 0 auto; }
.social-person__info { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.social-person__info p { font-size: var(--t-sm); }
.social-person__info a { color: var(--accent); }
.social-person__info a:hover { text-decoration: underline; }
.social-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px; }
.social-actions .btn { min-height: 36px; }
@media (max-width: 960px) {
  .social-person, .social-public { flex-wrap: wrap; }
  .social-person__info { flex-basis: calc(100% - 78px); }
  .social-actions { width: 100%; justify-content: flex-start; }
}
.social-empty, .social-guest { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; padding: 18px 0; }
.social-empty p { margin: 0; }
.social-guest { margin-bottom: 12px; border-bottom: 1px solid var(--line-2); }
.social-ticket { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; padding: 12px 16px; border: 1px dashed var(--line-3); border-radius: var(--r-md); background: var(--ink-2); }
.social-ticket > div { flex: 1; min-width: 140px; }
.social-ticket strong, .social-ticket small { display: block; }
.social-ticket__icon { display: grid; place-items: center; flex: 0 0 44px; height: 44px; border-radius: var(--r-sm); color: var(--gold); background: var(--ink-3); }
@media (min-width: 768px) and (max-width: 1024px) {
  .social-layout:not(.social-layout--guest) { grid-template-columns: 58px minmax(0, 1fr); }
  .social-nav .tabs__btn { justify-content: center; padding-inline: 0; }
  .social-nav__label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .social-nav .tabs__count { font-size: .62rem; position: absolute; right: 2px; top: 2px; padding-inline: 3px; }
}
@media (max-width: 767px) {
  .social-head { flex-direction: column; gap: var(--sp-4); margin-bottom: var(--sp-4); }
  .social-account { flex: auto; width: min(100%, 300px); }
  .social-layout { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .social-nav { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; padding: 5px; }
  .social-nav .tabs__btn { gap: 5px; padding-inline: 6px; font-size: var(--t-xs); }
  .social-nav .tabs__count { margin-inline-start: 0; }
  .social-actions .btn, .social-guest .btn { min-height: var(--tap); }
}
</style>
