<script setup>
import { computed, ref } from 'vue';
import { FILMS, POSTER, USERS, CONTINUE, ROOMS, COLLECTIONS, LIBRARY } from '../data.js';
import { filmById, icon, paletteOf, toast, watchlist } from '../shared.js';
import FilmCard from '../components/FilmCard.vue';
import SessionProgress from '../components/SessionProgress.vue';

const HERO_SLIDES = [
  {
    id: "dune-2",
    desc: "Пол Атрейдес идёт по лезвию между пророчеством и местью, а пустыня забирает всё, что он любит. Вторая часть — та, где пустыня наконец отвечает.",
  },
  {
    id: "oppenheimer",
    desc: "Человек, который придумал бомбу, а потом всю жизнь учился с этим жить. Три часа разговоров, которые громче любого взрыва.",
  },
  {
    id: "blade-runner-2049",
    desc: "Офицер Кей ищет человека, который сорок лет назад исчез из всех баз. Ответ меняет не только дело, но и его самого.",
  },
];

const fmtRuntime = (m) => `${Math.floor(m / 60)} ч ${m % 60} мин`;
const fmtRating = (r) => r.toFixed(1);

const slideIndex = ref(0);
const slide = computed(() => HERO_SLIDES[slideIndex.value]);
const film = computed(() => filmById(slide.value.id));
const featureRoom = ROOMS.find(room => room.id === 'night-of-dune');
const hasSession = computed(() => film.value.id === featureRoom.film);
const popular = [...FILMS].sort((a,b) => b.rating - a.rating).slice(0,12);
const newest = FILMS.filter(f => f.year >= 2023 && !popular.includes(f)).sort((a,b) => b.year - a.year || b.rating - a.rating).slice(0,6);
const openRooms = ROOMS.filter(room => !room.private).length;
function toggleList() {
  const id = film.value.id;
  watchlist[id] = !(watchlist[id] ?? LIBRARY.will.includes(id));
  toast(watchlist[id] ? 'Добавлено в «Буду смотреть»' : 'Убрано из списка');
}
const queued = computed(() => watchlist[film.value.id] ?? LIBRARY.will.includes(film.value.id));
</script>

<template>
<!-- ================= HERO ================= -->
<section class="hero" aria-labelledby="heroTitle" :style="{ '--hero-glow': paletteOf(film.id)[0] + '80' }">
  <div class="wrap">
    <div class="hero__inner">
      <div class="hero__text">
        <h1 class="hero__title" id="heroTitle">{{ film.title.replace(': ', ': ') }}</h1>
        <p class="hero__original" id="heroOriginal" lang="en">{{ film.orig }}</p>
        <div class="hero__meta" id="heroMeta">
          <span class="hero__score">{{ fmtRating(film.rating) }}</span><span class="sep"></span><span>{{ film.year }}</span>
          <span class="sep"></span><span>{{ film.genres.slice(0, 2).join(' · ') }}</span><span class="sep"></span><span>{{ fmtRuntime(film.runtime) }}</span>
        </div>
        <p class="hero__desc" id="heroDesc">{{ slide.desc }}</p>
        <div class="hero__actions">
          <a class="btn btn--primary btn--lg" :href="hasSession ? 'room.html' : `room.html?film=${film.id}`">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12 8 5.2Z"/></svg>
            Смотреть вместе
          </a>
          <button class="btn btn--ghost btn--lg" type="button" data-add-list @click="toggleList" :aria-pressed="queued">
            <span class="icon-inline" v-html="icon(queued ? 'check' : 'plus', 16)"></span>{{ queued ? 'В «Буду смотреть»' : 'В список' }}
          </button>
        </div>
        <div class="hero__social" :hidden="!hasSession">
          <div class="hero__faces">
            <span class="avatar avatar--sm"><img src="assets/avatars/maks.jpg" alt="" width="30" height="30"></span>
            <span class="avatar avatar--sm"><img src="assets/avatars/polina.jpg" alt="" width="30" height="30"></span>
            <span class="avatar avatar--sm"><img src="assets/avatars/danya.jpg" alt="" width="30" height="30"></span>
            <span class="avatar avatar--sm"><img src="assets/avatars/anya.jpg" alt="" width="30" height="30"></span>
          </div>
          <span>4 друга уже в комнате «Ночь Дюны»</span>
        </div>
      </div>

      <div class="hero__art">
        <div class="hero__poster">
          <img id="heroPoster" :src="POSTER(film.id)" :alt="`Постер «${film.title}»`" width="300" height="450">
        </div>
        <div class="hero__reflect" aria-hidden="true">
          <img id="heroReflect" :src="POSTER(film.id)" alt="">
        </div>
        <a class="hero__float" id="heroSession" :hidden="!hasSession" href="room.html" aria-label="Войти в комнату «Ночь Дюны»">
          <span class="hero__session-title">Ночь Дюны</span>
          <span class="hero__session-host">Ведёт nika.frames</span>
          <span class="hero__session-progress" id="heroSessionProgress"><SessionProgress :room="featureRoom" :runtime="filmById(featureRoom.film).runtime" /></span>
        </a>
      </div>
    </div>

    <div class="hero__dots" role="tablist" aria-label="Рекомендуемые фильмы">
      <button v-for="(item, index) in HERO_SLIDES" :key="item.id" class="hero__dot" :class="{ 'is-on': slideIndex === index }" role="tab" :aria-selected="slideIndex === index" :aria-label="filmById(item.id).title" :data-slide="index" type="button" @click="slideIndex = index"></button>
    </div>
  </div>
</section>

<!-- ================= ПРОДОЛЖИТЬ ПРОСМОТР ================= -->
<section class="section section--tight" aria-labelledby="contTitle">
  <div class="wrap">
    <div class="sechead">
      <h2 class="sechead__title" id="contTitle">Продолжить просмотр</h2>
      <a class="sechead__link" href="profile.html">История просмотра <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
    </div>
    <div class="contrail" id="continueRail">
        <a v-for="item in CONTINUE" :key="item.id" class="contcard" :href="`room.html?film=${item.id}`" :style="{ '--c1': paletteOf(item.id)[0] }">
          <span class="contcard__art"><img :src="POSTER(item.id)" alt="" loading="lazy"><span class="contcard__play" v-html="icon('play', 17)"></span><span class="contcard__bar"><i :style="{ width: `${item.progress}%` }"></i></span></span>
          <span class="contcard__body"><span class="contcard__title">{{ filmById(item.id).title }}</span><span class="contcard__meta">Осталось {{ item.left }} · {{ item.progress }}%</span></span>
        </a>
      </div>
  </div>
</section>

<!-- ================= ПОПУЛЯРНЫЕ ================= -->
<section class="section" aria-labelledby="popTitle">
  <div class="wrap">
    <div class="sechead">
      <h2 class="sechead__title" id="popTitle">Популярное на MovieTG</h2>
      <div class="row" style="gap:12px">
        <div class="rail__nav">
          <button class="rail__btn" data-rail-dir="prev" aria-label="Назад" type="button"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6"/></svg></button>
          <button class="rail__btn" data-rail-dir="next" aria-label="Вперёд" type="button"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg></button>
        </div>
        <a class="sechead__link" href="catalog.html">Весь каталог <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
      </div>
    </div>
    <div class="rail" data-rail>
      <div class="rail__track" id="popularRail">
        <FilmCard v-for="item in popular" :key="item.id" :film="item" />
      </div>
    </div>
  </div>
</section>

<!-- ================= НОВИНКИ ================= -->
<section class="section section--tight" aria-labelledby="newTitle">
  <div class="wrap">
    <div class="sechead">
      <h2 class="sechead__title" id="newTitle">Новинки</h2>
      <a class="sechead__link" href="catalog.html?year=2024">Все фильмы 2024 <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
    </div>
    <div class="grid-new" id="newGrid">
        <FilmCard v-for="item in newest" :key="item.id" :film="item" />
      </div>
  </div>
</section>

<!-- ================= КОМНАТЫ ================= -->
<section class="section" id="rooms" aria-labelledby="roomsTitle">
  <div class="wrap">
    <div class="sechead">
      <h2 class="sechead__title" id="roomsTitle">Комнаты просмотра</h2>
      <span class="rooms-count" id="openRoomsCount">Открытых комнат: {{ openRooms }}</span>
    </div>
    <p class="section__lede">Открытая комната видна всем — заходите и смотрите с любого момента, комната подстроит таймкод. Приватные комнаты доступны только по ссылке-приглашению.</p>
    <div class="rooms-grid" id="roomsGrid">
        <article v-for="room in ROOMS" :key="room.id" class="roomcard" :style="{ '--c1': paletteOf(room.film)[0] }">
          <a class="roomcard__art" href="room.html" :aria-label="`Войти в комнату ${room.title}`"><img :src="POSTER(room.film)" :alt="`Постер «${filmById(room.film).title}»`" loading="lazy"></a>
          <div class="roomcard__body">
            <h3 class="roomcard__title"><span v-if="room.private" class="icon-inline" v-html="icon('lock', 14)"></span>{{ room.title }}</h3>
            <div class="roomcard__host"><span class="avatar avatar--xs"><img :src="`assets/avatars/${USERS[room.host].avatar}.jpg`" alt="" width="24" height="24"></span><b>{{ USERS[room.host].nick }}</b><span class="icon-inline" v-html="icon('crown', 11, 'crown')"></span></div>
            <div class="roomcard__facts"><span><span class="icon-inline" v-html="icon('users', 11)"></span> {{ room.members }} в комнате</span><span>{{ room.mood }}</span></div>
            <SessionProgress :room="room" :runtime="filmById(room.film).runtime" />
            <div class="roomcard__foot"><a class="btn btn--sm" :class="room.private ? 'btn--ghost' : 'btn--primary'" href="room.html">{{ room.private ? 'По приглашению' : 'Войти' }}</a></div>
          </div>
        </article>
      </div>
  </div>
</section>

<!-- ================= ПОДБОРКИ ================= -->
<section class="section" id="collections" aria-labelledby="colTitle">
  <div class="wrap">
    <div class="sechead">
      <div>
        <span class="eyebrow" style="margin-bottom:10px">подборки</span>
        <h2 class="sechead__title" id="colTitle">Собрано вручную</h2>
      </div>
      <a class="sechead__link" href="catalog.html">Все подборки <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>
    </div>
    <div class="collections-grid" id="collectionsGrid">
        <a v-for="collection in COLLECTIONS" :key="collection.id" class="collection" href="catalog.html">
          <span class="collection__stack" aria-hidden="true"><img v-for="id in collection.films.slice(0, 3)" :key="id" :src="POSTER(id)" alt="" loading="lazy"></span>
          <span class="collection__body"><span class="collection__count">{{ collection.films.length }} фильмов</span><span class="collection__title">{{ collection.title }}</span><span class="collection__desc">{{ collection.desc }}</span></span>
        </a>
      </div>
  </div>
</section>
</template>
