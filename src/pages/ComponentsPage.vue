<script setup>
import { ref } from 'vue';
import { ACHIEVEMENTS, ROOMS, SORT_OPTIONS } from '../data.js';
import { filmById, icon, toast } from '../shared.js';
import ChoiceMenu from '../components/ChoiceMenu.vue';
import FeaturedSession from '../components/FeaturedSession.vue';
import FilmCard from '../components/FilmCard.vue';
import RoomCard from '../components/RoomCard.vue';

const tokens = [
  ['--ink-1', 'Основной фон'], ['--ink-2', 'Поверхность панели'],
  ['--ink-3', 'Выделенная поверхность'], ['--text', 'Основной текст'],
  ['--text-dim', 'Вторичный текст'], ['--accent', 'Акцент и действия'],
  ['--gold', 'Ранг и корона'], ['--live', 'Ошибки и рассинхронизация'],
];
const featuredRoom = ROOMS.find(room => room.id === 'night-of-dune');
const privateRoom = ROOMS.find(room => room.private);
const featuredFilm = filmById(featuredRoom.film);
const achievement = ACHIEVEMENTS[0];
const rating = ref(6.5);
const sort = ref('rating');
const sortOptions = SORT_OPTIONS.filter(option => option.value === 'rating' || option.value === 'year');
const revealPassword = ref(false);
const genres = ['фантастика', 'драма', 'аниме'];
const genre = ref(genres[0]);
const ratingChip = ref(true);
const libraryTabs = [['Смотрю', 4], ['Буду смотреть', 6], ['Просмотрено', 12], ['Забросил', 2]];
const libraryTab = ref(0);
const visibility = ref('Открытая');
</script>

<template>
<div class="wrap kit">
  <header class="kit__head">
    <h1>UI-кит MovieTG</h1>
    <p>Образцы с главной, из каталога, комнаты просмотра и профиля. Карточки используют те же Vue-компоненты, что и рабочие страницы.</p>
  </header>

  <!-- 01 Палитра -->
  <section class="kit__block">
    <h2 class="kit__label">Палитра и токены</h2>
    <div class="swatches">
      <div v-for="[token, label] in tokens" :key="token" class="sw">
        <span class="sw__chip" :style="{ background: `var(${token})` }"></span>
        <b>{{ token }}</b><span>{{ label }}</span>
      </div>
    </div>
    <div class="kit__row" style="margin-top:18px">
      <span class="tag">--r-sm · 10px</span>
      <span class="tag">--r-md · 14px</span>
      <span class="tag">--r-lg · 20px</span>
      <span class="tag">--sp-4 · 16px</span>
      <span class="tag">--tap · 44px</span>
    </div>
  </section>

  <!-- 02 Типографика -->
  <section class="kit__block">
    <h2 class="kit__label">Типографика</h2>
    <div class="kit__type">
      <div>
        <span class="kit__hint">Display · Unbounded 800</span>
        <div class="kit__display">Смотреть вместе</div>
      </div>
      <div>
        <span class="kit__hint">H2 · Unbounded 800</span>
        <div style="font-family:var(--f-display);font-weight:800;font-size:var(--t-h2);letter-spacing:-.02em">Комнаты просмотра</div>
      </div>
      <div>
        <span class="kit__hint">Body · Manrope 400</span>
        <p style="color:var(--text-dim);max-width:60ch">Комната подстраивает таймкод под каждого участника: войти можно с любой минуты, и плеер сам догонит ведущего. Текст набран Manrope — нейтральный гротеск, который не спорит с постером.</p>
      </div>
      <div>
        <span class="kit__hint">Micro · JetBrains Mono 400</span>
        <div class="mono">01:24:38 · 8.5 · 5 участников</div>
      </div>
    </div>
  </section>

  <!-- 03 Кнопки -->
  <section class="kit__block">
    <h2 class="kit__label">Кнопки</h2>
    <div class="kit__row">
      <button class="btn btn--primary" type="button">Смотреть вместе</button>
      <button class="btn btn--solid" type="button">В список</button>
      <button class="btn btn--ghost" type="button">Пригласить</button>
      <button class="btn btn--quiet" type="button">Отмена</button>
      <button class="btn btn--gold" type="button">Открыть титул</button>
      <button class="btn btn--danger" type="button">Закрыть комнату</button>
    </div>
    <div class="kit__row" style="margin-top:14px">
      <button class="btn btn--primary btn--sm" type="button">Маленькая</button>
      <button class="btn btn--primary" type="button">Обычная</button>
      <button class="btn btn--primary btn--lg" type="button">Большая</button>
      <button class="btn btn--primary" type="button" disabled>Недоступна</button>
      <button class="iconbtn" type="button" aria-label="Поиск">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.2 16.2 21 21"/></svg>
      </button>
    </div>
  </section>

  <!-- 04 Поля -->
  <section class="kit__block">
    <h2 class="kit__label">Поля и контролы</h2>
    <div class="kit__grid2">
      <div class="field">
        <label class="field__label" for="k1">E-mail</label>
        <input class="input" id="k1" placeholder="you@movietg.ru">
      </div>
      <div class="field">
        <label class="field__label" for="k2">Пароль</label>
        <div class="inputwrap">
          <input class="input" id="k2" :type="revealPassword ? 'text' : 'password'" value="kino-demo">
          <button class="inputwrap__action" type="button" :aria-label="revealPassword ? 'Скрыть пароль' : 'Показать пароль'" @click="revealPassword = !revealPassword">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>
          </button>
        </div>
      </div>
      <div class="field">
        <label class="field__label" for="k3">Поиск по каталогу</label>
        <div class="inputwrap">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.2 16.2 21 21"/></svg>
          <input class="input input--icon" id="k3" placeholder="Найти фильм">
        </div>
      </div>
      <div class="field">
        <label class="field__label" for="k4">Сортировка</label>
        <ChoiceMenu id="k4" label="Сортировка" v-model="sort" :options="sortOptions" />
      </div>
      <div class="field">
        <label class="field__label" for="k5">Комментарий</label>
        <textarea class="textarea" id="k5" rows="2" placeholder="Что сказать участникам?"></textarea>
      </div>
      <div class="field">
        <span class="field__label">Минимальный рейтинг</span>
        <input class="range" type="range" min="0" max="9" step="0.5" v-model.number="rating" :style="{ '--fill': `${rating / 9 * 100}%` }" aria-label="Рейтинг">
        <span class="mono" style="text-transform:none;letter-spacing:.02em">значение: {{ rating.toFixed(1) }}</span>
      </div>
    </div>
    <div class="kit__row" style="margin-top:18px">
      <label class="check"><input type="checkbox" checked><span>Запомнить меня</span></label>
      <label class="switch"><input type="checkbox" checked><span>Скрывать спойлеры</span></label>
    </div>
  </section>

  <!-- 05 Чипы и теги -->
  <section class="kit__block">
    <h2 class="kit__label">Чипы, теги, статусы</h2>
    <div class="kit__row">
      <button v-for="item in genres" :key="item" class="chip" :class="{ 'is-on': genre === item }" :aria-pressed="genre === item" type="button" @click="genre = genre === item ? '' : item">{{ item }}</button>
      <button v-if="ratingChip" class="chip chip--removable is-on" type="button" @click="ratingChip = false">рейтинг от 8.0 <span aria-hidden="true">✕</span></button>
    </div>
    <div class="kit__row" style="margin-top:14px">
      <span class="tag tag--gold">Режиссёр II</span>
      <span class="tag">Москва</span>
      <span class="syncbadge"><span class="icon-inline" v-html="icon('check', 12)"></span>Синхронизировано с ведущим</span>
      <span class="member__time member__time--lag">01:19:04</span>
    </div>
    <div class="kit__row" style="margin-top:14px">
      <span class="avatar avatar--xs"><img src="assets/avatars/maks.jpg" alt=""></span>
      <span class="avatar avatar--sm"><img src="assets/avatars/polina.jpg" alt=""></span>
      <span class="avatar avatar--lg"><img src="assets/avatars/danya.jpg" alt=""></span>
      <span class="avatar avatar--ring"><img src="assets/avatars/nika.jpg" alt=""></span>
      <span class="crown"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 8.5 8 12l4-6 4 6 4.5-3.5-1.6 9.5H5.1L3.5 8.5Z"/></svg></span>
    </div>
  </section>

  <!-- 06 Карточки -->
  <section class="kit__block">
    <h2 class="kit__label">Карточки</h2>
    <div class="kit__previews">
      <figure class="kit__sample kit__sample--film">
        <figcaption class="kit__hint">Фильм в библиотеке</figcaption>
        <FilmCard :film="featuredFilm" flag="Смотрю" flag-class="film__flag--status" :progress="51" />
      </figure>
      <figure class="kit__sample">
        <figcaption class="kit__hint">Сеанс на главной</figcaption>
        <FeaturedSession :room="featuredRoom" />
      </figure>
      <figure class="kit__sample">
        <figcaption class="kit__hint">Открытая комната</figcaption>
        <RoomCard :room="featuredRoom" />
      </figure>
      <figure class="kit__sample">
        <figcaption class="kit__hint">Приватная комната</figcaption>
        <RoomCard :room="privateRoom" />
      </figure>
    </div>
    <article class="ach ach--gold kit__achievement">
      <span class="ach__icon" v-html="icon(achievement.icon, 18)"></span>
      <div class="ach__body"><div class="ach__name">{{ achievement.name }}</div><div class="ach__desc">{{ achievement.desc }}</div></div>
    </article>
  </section>

  <!-- 07 Навигация -->
  <section class="kit__block">
    <h2 class="kit__label">Навигация</h2>
    <div class="tabs" role="tablist" aria-label="Библиотека фильмов">
      <button v-for="([label, count], index) in libraryTabs" :key="label" class="tabs__btn" :class="{ 'is-on': libraryTab === index }" role="tab" :aria-selected="libraryTab === index" type="button" @click="libraryTab = index">{{ label }} <span class="tabs__count">{{ count }}</span></button>
    </div>
    <div class="kit__row" style="margin-top:18px">
      <div class="segmented" style="max-width:280px">
        <button v-for="option in ['Открытая', 'Приватная']" :key="option" class="segmented__btn" :class="{ 'is-on': visibility === option }" :aria-pressed="visibility === option" @click="visibility = option" type="button">{{ option }}</button>
      </div>
      <div class="rail__nav">
        <button class="rail__btn" type="button" aria-label="Назад">←</button>
        <button class="rail__btn" type="button" aria-label="Вперёд">→</button>
      </div>
    </div>
    <div class="kit__row" style="margin-top:18px">
      <span class="sechead__link">Все фильмы →</span>
      <span class="eyebrow">подборки</span>
    </div>
  </section>

  <!-- 08 Модалка и тосты -->
  <section class="kit__block">
    <h2 class="kit__label">Оверлеи</h2>
    <p style="color:var(--text-dim);max-width:62ch;margin-bottom:16px">Авторизация и регистрация живут в одном модальном окне с размытым затемнением. Внутри — переключатель режима, поля с состояниями ошибки и вход через VK ID / Google.</p>
    <div class="kit__row">
      <button class="btn btn--primary" type="button" data-auth="login">Открыть «Вход»</button>
      <button class="btn btn--ghost" type="button" data-auth="signup">Открыть «Регистрация»</button>
      <button class="btn btn--quiet" type="button" @click="toast('Ссылка скопирована')">Показать тост</button>
    </div>
  </section>

  <!-- 09 Состояния -->
  <section class="kit__block">
    <h2 class="kit__label">Пустые состояния</h2>
    <div class="empty">
      <span class="empty__icon">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4.5 6.5A8 8 0 1 1 4 12"/><path d="M4 3.5v4h4"/><path d="M12 8.5V12l3 1.8"/></svg>
      </span>
      <h3>Под такие фильтры ничего нет</h3>
      <p>Снимите пару условий — например, минимальный рейтинг или страну.</p>
      <a class="btn btn--primary" href="catalog.html">В каталог</a>
    </div>
  </section>
</div>
</template>
