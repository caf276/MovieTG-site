<script setup>
import { computed, nextTick, reactive, ref } from 'vue';
import { ACHIEVEMENTS, LIBRARY } from '../data.js';
import { icon, filmById, profile, session, toast, watchlist } from '../shared.js';
import ChoiceMenu from '../components/ChoiceMenu.vue';
import FilmCard from '../components/FilmCard.vue';
import { connections } from '../social.js';

const socialCounts = computed(() => connections('nika'));

const TABS = [
  { key: "watching", label: "Смотрю" },
  { key: "will", label: "Буду смотреть" },
  { key: "watched", label: "Просмотрено" },
  { key: "dropped", label: "Забросил" },
  { key: "liked", label: "Понравившиеся" },
  { key: "favorite", label: "Избранное" },
  { key: "history", label: "История просмотра" },
];

const STATUS_FLAG = {
  watching: { text: "Смотрю", cls: "film__flag--status" },
  will: { text: "В списке", cls: "" },
  watched: { text: "Просмотрено", cls: "" },
  dropped: { text: "Заброшено", cls: "" },
};

const titles = ['Полуночный зритель', 'Хранитель подборок', 'Первый ряд', 'Без титула']
  .map(label => ({ value: label, label }));
const active = ref('watching');
const library = computed(() => ({ ...LIBRARY, will: [...new Set([...LIBRARY.will, ...Object.keys(watchlist).filter(id => watchlist[id])])].filter(id => watchlist[id] !== false && filmById(id)) }));
const entries = computed(() => library.value[active.value].map(item => typeof item === 'string' ? { id: item } : item));
const flag = computed(() => STATUS_FLAG[active.value] || { text: ({ liked: '♥', favorite: '★' })[active.value], cls: 'film__flag--status' });
const avatarUrl = computed(() => `assets/avatars/${profile.avatar}.jpg`);
const editing = ref(false);
const editPanel = ref(null);
const nickInput = ref(null);
const draft = reactive({ ...profile });
async function startEdit() {
  Object.assign(draft, profile);
  editing.value = true;
  await nextTick();
  nickInput.value?.focus({ preventScroll: true });
  editPanel.value?.scrollIntoView({ block: 'center' });
}
function saveEdit() {
  const nick = draft.nick.trim();
  if (nick.length < 3) return toast('Ник короче трёх символов', 'err');
  Object.assign(profile, { ...draft, nick });
  editing.value = false;
  toast('Профиль обновлён');
}
</script>

<template>
<div class="wrap">
  <section class="profile-hero" id="profileHero" :class="{ 'is-editing': editing }" aria-labelledby="profileName">
    <div class="profile-hero__bg" aria-hidden="true">
      <img src="assets/posters/blade-runner-2049.jpg" alt="">
    </div>

    <div class="profile-hero__inner">
      <div class="profile-ava">
        <div class="profile-ava__ring">
          <span class="avatar avatar--xl"><img :src="avatarUrl" :alt="`Аватар ${profile.nick}`" width="132" height="132"></span>
        </div>
        <span class="profile-ava__level" title="Уровень 34">34</span>
      </div>

      <div class="profile-info">
        <div class="profile-name">
          <h1 id="profileName" data-nick>{{ profile.nick }}</h1>
          <span class="profile-verified" title="Верифицированный аккаунт">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>
            <span class="sr-only">Верифицированный аккаунт</span>
          </span>
        </div>

        <div class="profile-tags">
          <span class="tag tag--gold">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.5 8.5 8 12l4-6 4 6 4.5-3.5-1.6 9.5H5.1L3.5 8.5Z"/></svg>
            <span data-rank>Режиссёр II</span>
          </span>
          <span class="tag" data-title>{{ profile.title }}</span>
          <span class="tag">{{ profile.city }}</span>
          <span class="tag">с марта 2024</span>
        </div>

        <div class="profile-level">
          <span class="profile-level__txt">LV 34</span>
          <span class="profile-level__bar"><i></i></span>
          <span class="profile-level__txt">6 840 / 10 700 XP</span>
        </div>

        <div class="profile-stats">
          <a class="profile-stat profile-stat--link" href="friends.html"><b>{{ socialCounts.friends.length }}</b><span>друзей</span></a>
          <a class="profile-stat profile-stat--link" href="friends.html?section=followers"><b>{{ socialCounts.followers.length }}</b><span>подписчиков</span></a>
          <div class="profile-stat"><b>412</b><span>часов</span></div>
          <div class="profile-stat"><b>37</b><span>комнат</span></div>
        </div>

        <div class="profile-actions">
          <button class="btn btn--primary btn--sm" id="editBtn" @click="startEdit" :disabled="editing" v-show="!session.guest" type="button" data-login-only>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 4.5 19.5 8.5 8.8 19.2 4 20l.8-4.8L15.5 4.5Z"/></svg>
            {{ editing ? 'Режим редактирования' : 'Редактировать профиль' }}
          </button>
          <button class="btn btn--ghost btn--sm" type="button" data-auth="login" data-guest-only v-show="session.guest">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20.5c0-3.6 3.3-6 7.5-6s7.5 2.4 7.5 6"/></svg>
            Войти в аккаунт
          </button>
          <button class="btn btn--ghost btn--sm" type="button">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="17.5" cy="6" r="2.8"/><circle cx="6.5" cy="12" r="2.8"/><circle cx="17.5" cy="18" r="2.8"/><path d="M9 10.8l6-3.2M9 13.2l6 3.2"/></svg>
            Поделиться
          </button>
        </div>
      </div>

      <!-- ===== Режим редактирования ===== -->
      <div class="profile-edit" id="profileEdit" ref="editPanel">
        <div class="profile-edit__ava">
          <span class="avatar avatar--xl"><img :src="avatarUrl" alt="" width="132" height="132"></span>
          <button class="upload" @click="toast('В прототипе загрузка аватарки не подключена')" type="button" aria-label="Загрузить новую аватарку">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16"/></svg>
          </button>
          <div>
            <div style="font-size:var(--t-sm);font-weight:600;margin-bottom:4px">Аватарка</div>
            <div class="mono" style="text-transform:none;letter-spacing:.02em">PNG или JPG, до 4 МБ, минимум 400×400</div>
          </div>
        </div>

        <div class="profile-edit__grid">
          <div class="field">
            <label class="field__label" for="editNick">Ник</label>
            <input class="input" id="editNick" ref="nickInput" v-model="draft.nick" maxlength="24">
          </div>
          <div class="field">
            <label class="field__label" for="editName">Имя</label>
            <input class="input" id="editName" v-model="draft.name">
          </div>
          <div class="field">
            <label class="field__label" for="editCity">Город</label>
            <input class="input" id="editCity" v-model="draft.city">
          </div>
          <div class="field">
            <label class="field__label" for="editTitle">Титул</label>
            <ChoiceMenu id="editTitle" label="Титул" v-model="draft.title" :options="titles" />
          </div>
          <div class="field field--full">
            <label class="field__label" for="editBio">О себе</label>
            <textarea class="textarea" id="editBio" v-model="draft.bio" rows="3"></textarea>
          </div>
        </div>

        <div class="profile-edit__foot">
          <button class="btn btn--primary btn--sm" id="saveProfile" @click="saveEdit" type="button">Сохранить</button>
          <button class="btn btn--quiet btn--sm" id="cancelEdit" @click="editing = false" type="button">Отмена</button>
          <div class="spacer"></div>
          <button class="btn btn--danger btn--sm" type="button" data-logout v-show="!session.guest" @click="editing = false">Выйти из аккаунта</button>
        </div>
      </div>
    </div>
  </section>

  <!-- ===== Достижения ===== -->
  <section class="section section--tight" aria-labelledby="achTitle">
    <div class="sechead">
      <h2 class="sechead__title" id="achTitle">Достижения</h2>
      <span class="mono">6 из 12 открыто</span>
    </div>
    <div class="ach-grid" id="achGrid">
      <article v-for="achievement in ACHIEVEMENTS" :key="achievement.name" class="ach" :class="{ 'ach--locked': achievement.locked, 'ach--gold': achievement.gold }">
        <span class="ach__icon" v-html="icon(achievement.icon, 18)"></span>
        <div class="ach__body"><div class="ach__name">{{ achievement.name }}</div><div class="ach__desc">{{ achievement.desc }}</div></div>
      </article>
    </div>
  </section>

  <!-- ===== Библиотека ===== -->
  <section class="profile-tabs-wrap" aria-labelledby="libTitle">
    <h2 class="sr-only" id="libTitle">Библиотека фильмов</h2>
    <div class="tabs" id="libTabs" role="tablist" aria-label="Библиотека фильмов">
      <button v-for="tab in TABS" :key="tab.key" class="tabs__btn" :class="{ 'is-on': tab.key === active }" :data-tab="tab.key" role="tab" :aria-selected="tab.key === active" type="button" @click="active = tab.key">{{ tab.label }}<span class="tabs__count">{{ library[tab.key].length }}</span></button>
    </div>
    <div class="profile-panel">
      <div class="grid-films" id="libGrid" v-show="entries.length">
      <FilmCard v-for="entry in entries" :key="entry.id" :film="filmById(entry.id)" :flag="flag.text" :flag-class="flag.cls" :progress="entry.progress" :when="entry.when" />
    </div>
      <div class="empty" id="libEmpty" v-show="!entries.length">
        <span class="empty__icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7.5 4.5v15M16.5 4.5v15M3 9.5h4.5M3 14.5h4.5M16.5 9.5H21M16.5 14.5H21"/></svg>
        </span>
        <h3>Здесь пока пусто</h3>
        <p>Добавьте фильмы из каталога — они появятся в этой вкладке.</p>
        <a class="btn btn--primary" href="catalog.html">Перейти в каталог</a>
      </div>
    </div>
  </section>
</div>
</template>
