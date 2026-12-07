<script setup>
import { onMounted, ref } from 'vue';
import duneKeyArt from '../../assets/film-art/dune-2.webp';
import inceptionKeyArt from '../../assets/film-art/inception.webp';
import FilmTrailer from '../components/FilmTrailer.vue';
import { POSTER } from '../data.js';
import { seriesOf, TRAILERS } from '../film-extras.js';
import { filmById, icon, paletteOf, params } from '../shared.js';

const film = filmById(params.get('film'));
const trailer = film && TRAILERS[film.id];
const trailerMode = ref(null);
const defaultTrailerStill = trailer ? `url('assets/trailers/${film.id}.webp')` : null;
const trailerStill = ref(defaultTrailerStill);
const series = film ? seriesOf(film) : [];
const artByFilm = {
  'dune-2': { src: duneKeyArt, width: 1440, height: 2160 },
  inception: { src: inceptionKeyArt, width: 1280, height: 720, landscape: true },
};
const keyArt = film && artByFilm[film.id];
const artwork = film && (keyArt || { src: POSTER(film.id), width: 520, height: 780 });
const [ambient, rim] = paletteOf(film?.id);
const runtime = film && [Math.floor(film.runtime / 60) && `${Math.floor(film.runtime / 60)} ч`, film.runtime % 60 && `${film.runtime % 60} мин`].filter(Boolean).join(' ');

function onTrailerPlaying(mode, still) {
  trailerMode.value = mode;
  if (mode) trailerStill.value = still ? `url("${still}")` : defaultTrailerStill;
}

function createRoom() {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), byte => byte.toString(16).padStart(2, '0')).join('');
  location.href = `room.html?${new URLSearchParams({ film: film.id, room: id })}`;
}

onMounted(() => {
  document.title = `${film?.title ?? 'Фильм не найден'} — MovieTG`;
});
</script>

<template>
  <div class="film-page" :style="{ '--film-ambient': ambient, '--film-rim': rim, '--trailer-still': trailerStill }">
    <div v-if="film" class="film-page__ambient" :class="{ 'is-trailer': Boolean(trailerMode) }" aria-hidden="true">
      <img :src="artwork.src" alt="" decoding="async">
    </div>
    <div class="wrap film-detail" :class="{ 'film-detail--scene': film, 'film-detail--trailer': trailer }">
      <a class="film-detail__back" href="catalog.html">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5m7-7-7 7 7 7"/></svg>
        В каталог
      </a>
      <article v-if="film" class="film-detail__layout" aria-labelledby="filmTitle">
        <div id="filmTrailerStage" class="film-detail__visual"
          :class="{ 'film-detail__visual--key': keyArt, 'is-embed': trailerMode === 'embed' }">
          <div id="filmTrailerArt" class="film-detail__art" :class="{ 'film-detail__art--landscape': artwork.landscape }">
            <img :src="artwork.src" :alt="`${artwork.landscape ? 'Кадр из фильма' : 'Постер'} «${film.title}»`" :width="artwork.width" :height="artwork.height" fetchpriority="high">
          </div>
        </div>
        <div class="film-detail__copy">
          <header class="film-detail__heading">
            <h1 id="filmTitle">{{ film.title }}</h1>
            <p class="film-detail__original">{{ film.orig }}</p>
          </header>
          <div class="film-detail__facts">
            <p class="film-detail__release">
              <span>{{ film.year }}</span><span>{{ runtime }}</span>
            </p>
            <section class="film-detail__about" aria-labelledby="aboutFilm">
              <h2 class="sr-only" id="aboutFilm">О фильме</h2>
              <p>{{ film.logline }}</p>
            </section>
            <dl class="film-detail__credits">
              <div><dt>Страна</dt><dd>{{ film.country.join(', ') }}</dd></div>
              <div><dt>Жанры</dt><dd>{{ film.genres.join(', ') }}</dd></div>
            </dl>
          </div>
          <div class="film-detail__actions">
            <button class="btn btn--primary btn--lg" type="button" @click="createRoom">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
              Создать комнату
            </button>
            <figure class="film-detail__rating">
              <div class="film-detail__ring">
                <svg viewBox="0 0 64 64" aria-hidden="true">
                  <circle cx="32" cy="32" r="27" />
                  <circle class="film-detail__arc" cx="32" cy="32" r="27" pathLength="10" :stroke-dasharray="`${film.rating} 10`" transform="rotate(-90 32 32)" />
                </svg>
                <span>{{ film.rating.toFixed(1) }}<span class="sr-only"> из 10</span></span>
              </div>
              <figcaption>Рейтинг<br>в каталоге</figcaption>
            </figure>
          </div>
          <FilmTrailer v-if="trailer" :film="film" :video="trailer" @playing="onTrailerPlaying" />
        </div>
      </article>
      <section v-else class="empty">
        <h1>Фильм не найден</h1>
        <p>Проверьте ссылку или выберите фильм в каталоге.</p>
      </section>
    </div>
  </div>
  <div v-if="series.length" class="wrap film-extras">
    <section class="film-series" aria-labelledby="filmSeriesTitle">
      <h2 id="filmSeriesTitle">Фильмы серии</h2>
      <div v-for="group in series" :key="group.label" class="film-series__group">
        <h3>{{ group.label }}</h3>
        <ul class="film-series__list" role="list">
          <li v-for="part in group.films" :key="part.id">
            <a class="film-series__film" :href="`film.html?film=${part.id}`">
              <img :src="POSTER(part.id)" alt="" width="56" height="84" loading="lazy" decoding="async">
              <span class="film-series__text"><strong>{{ part.title }}</strong><span>{{ part.year }}</span></span>
              <span class="film-series__arrow icon-inline" v-html="icon('chevRight', 18)"></span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.film-detail {
  position: relative;
  isolation: isolate;
  padding-block: clamp(20px, 3vw, 42px) clamp(36px, 6vw, 84px);
}
.film-detail__back {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  min-height: var(--tap);
  margin-bottom: var(--sp-4);
  color: var(--text-dim);
  font-size: var(--t-sm);
}
.film-detail__back:hover { color: var(--text); }
.film-detail__layout {
  display: flex;
  align-items: center;
  min-height: clamp(410px, 36vw, 540px);
}
.film-page {
  --film-dissolve: 740ms cubic-bezier(.22, .61, .36, 1);
  position: relative;
  isolation: isolate;
}
.film-page__ambient {
  position: absolute;
  /* Bleed behind the lower part of the transparent header without changing its layout. */
  inset: calc(12px - var(--header-h)) 0 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  mask-image: linear-gradient(180deg, transparent 4px,
    rgba(0, 0, 0, .34) calc(var(--header-h) + 12px),
    #000 calc(var(--header-h) + clamp(76px, 8vw, 112px)),
    #000 46%, transparent 100%);
  background: radial-gradient(ellipse at 75% 28%,
    color-mix(in srgb, var(--film-rim) 50%, transparent), transparent 80%);
}
.film-page__ambient img,
.film-page__ambient::before {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 26%;
  transform: scale(1.2);
  filter: blur(clamp(52px, 7vw, 130px)) saturate(.88) brightness(.53);
  opacity: .63;
  transition: opacity var(--film-dissolve);
}
/* The YouTube frame is cross-origin; the local trailer still lights its surroundings. */
.film-page__ambient::before {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--trailer-still, none) center / cover no-repeat;
  opacity: 0;
}
.film-page__ambient.is-trailer img { opacity: .18; }
.film-page__ambient.is-trailer::before { opacity: .68; }
.film-page__ambient::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(11, 12, 16, .92), rgba(11, 12, 16, .62) 37%, transparent 76%);
}
.film-detail__visual {
  position: absolute;
  inset: 0 0 0 32%;
  pointer-events: none;
}
.film-detail__art {
  position: absolute;
  z-index: -1;
  inset: 0;
  overflow: hidden;
  background: var(--film-ambient);
  mask-image: linear-gradient(90deg, transparent 2%, #000 38%, #000 78%, transparent 98%),
    linear-gradient(180deg, transparent 2%, #000 13%, #000 64%, transparent 97%);
  mask-composite: intersect;
  transition: opacity var(--film-dissolve);
}
.film-detail__visual.is-embed .film-detail__art { opacity: .08; }
.film-detail__art img,
.film-detail__art :deep(video) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: var(--film-art-focus, center 26%);
  filter: brightness(var(--film-art-brightness, .83));
}
.film-detail__art::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, var(--ink-1), transparent 53%);
}
.film-detail__copy {
  position: relative;
  width: min(57%, 620px);
  min-width: 0;
  padding-block: var(--sp-4);
}
.film-detail__copy h1 {
  font-size: clamp(2.15rem, 3.8vw, 3.65rem);
  line-height: 1.08;
  text-wrap: balance;
  overflow-wrap: anywhere;
}
.film-detail__original {
  margin-top: var(--sp-2);
  color: var(--text-dim);
  font-size: var(--t-sm);
}
.film-detail__release {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  margin-top: var(--sp-4);
  font-size: var(--t-sm);
  font-weight: 700;
}
.film-detail__release span + span {
  border-left: 1px solid var(--line-3);
  padding-left: var(--sp-3);
  line-height: 1;
}
.film-detail__about {
  max-width: 48ch;
  margin-top: var(--sp-5);
  color: var(--text-dim);
}
.film-detail__credits {
  display: grid;
  gap: var(--sp-1);
  margin: var(--sp-5) 0 0;
  font-size: var(--t-sm);
}
.film-detail__credits > div {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  gap: var(--sp-3);
}
.film-detail__credits dt { color: var(--text-dim); }
.film-detail__credits dd { margin: 0; }
.film-detail__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp-3) var(--sp-5);
  margin-top: var(--sp-5);
}
.film-detail__rating {
  display: flex;
  align-items: center;
  gap: var(--sp-2);
  margin: 0;
  color: var(--text-dim);
  font-size: var(--t-xs);
  line-height: 1.35;
}
.film-detail__ring {
  display: grid;
  width: 58px;
  aspect-ratio: 1;
  place-items: center;
  color: var(--accent);
  font: 500 1rem var(--f-mono);
}
.film-detail__ring > * { grid-area: 1 / 1; }
.film-detail__ring svg { width: 100%; fill: none; stroke: var(--line-3); stroke-width: 5; }
.film-detail__arc { stroke: var(--accent); stroke-linecap: round; }
.film-detail .empty h1 { font-size: var(--t-h1); }
.film-extras { padding-bottom: clamp(40px, 6vw, 80px); }
.film-series h2 { margin-bottom: var(--sp-4); }
.film-series__group + .film-series__group { margin-top: var(--sp-5); }
.film-series__group h3 {
  margin-bottom: var(--sp-2);
  color: var(--text-dim);
  font: 600 var(--t-sm) var(--f-text);
}
.film-series__list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: var(--sp-3);
  margin: 0;
  padding: 0;
  list-style: none;
}
.film-series__film {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--sp-3);
  padding: var(--sp-2) var(--sp-3) var(--sp-2) var(--sp-2);
  border: 1px solid var(--line-2);
  border-radius: var(--r-md);
  background: var(--ink-2);
}
.film-series__film:is(:hover, :focus-visible) { border-color: var(--line-3); }
.film-series__film img {
  display: block;
  width: 52px;
  height: auto;
  aspect-ratio: 2 / 3;
  border-radius: var(--r-xs);
  object-fit: cover;
}
.film-series__text { display: grid; gap: var(--sp-1); }
.film-series__text strong { overflow-wrap: anywhere; }
.film-series__text > span { color: var(--text-dim); font: var(--t-xs) var(--f-mono); }
.film-series__arrow { color: var(--text-dim); }
.film-series__film:is(:hover, :focus-visible) .film-series__arrow { color: var(--accent); }
@media (min-width: 681px) and (max-width: 1099px) {
  .film-detail__visual { --trailer-start: 42%; }
}
@media (min-width: 1100px) {
  .film-detail__copy { width: min(53%, 580px); }
  .film-detail__visual {
    --trailer-start: 22%;
    --trailer-end: var(--pad);
    inset: 0 0 0 auto;
    width: clamp(590px, 54vw, 680px);
  }
  .film-detail__visual--key { width: clamp(610px, 59vw, 830px); }
  .film-detail__art {
    mask-image: linear-gradient(90deg, transparent 2%, #000 34%, #000 67%, transparent 98%),
      linear-gradient(180deg, transparent 2%, #000 18%, #000 65%, transparent 97%);
  }
  .film-detail__art::after { content: none; }
  .film-detail__art { --film-art-brightness: .8; }
  .film-detail__art--landscape { --film-art-focus: 55% center; }
}
@media (max-width: 680px) {
  .film-detail--scene .film-detail__back {
    padding-inline: var(--sp-3);
    border-radius: var(--r-sm);
    background: rgba(11, 12, 16, .86);
    color: var(--text);
  }
  .film-detail--trailer {
    --trailer-height: max(200px, calc((100vw - 2 * var(--pad)) * 9 / 16));
    --trailer-top: calc(clamp(20px, 3vw, 42px) + var(--tap) + var(--sp-2));
  }
  .film-detail__layout { display: block; min-height: 0; padding-top: clamp(128px, 37vw, 225px); }
  .film-detail--trailer .film-detail__layout { padding-top: var(--trailer-height); }
  .film-detail__visual {
    inset: 0 0 auto;
    height: clamp(245px, 66vw, 380px);
  }
  .film-detail--trailer .film-detail__visual { height: calc(var(--trailer-top) + var(--trailer-height) + var(--sp-5)); }
  .film-detail__art {
    mask-image: linear-gradient(180deg, transparent 4px, #000 26%, #000 42%, transparent 98%);
  }
  .film-detail__art::after { background: linear-gradient(180deg, rgba(11, 12, 16, .65), transparent 36%); }
  .film-detail__art { --film-art-focus: center 20%; }
  .film-page__ambient {
    mask-image: linear-gradient(180deg, transparent 4px,
      rgba(0, 0, 0, .28) calc(var(--header-h) + 10px),
      #000 calc(var(--header-h) + 80px), #000 29%, transparent 92%);
  }
  .film-page__ambient::after {
    background: linear-gradient(180deg, transparent, rgba(11, 12, 16, .83) 45%);
  }
  .film-detail__copy { display: flex; flex-direction: column; width: 100%; padding-block: 0; }
  .film-detail__copy h1 { font-size: clamp(1.75rem, 7.4vw, 2.8rem); }
}
@media (prefers-reduced-motion: reduce) {
  .film-page { --film-dissolve: 0s; }
}
</style>
