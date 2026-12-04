<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { FILMS } from '../data.js';
import { icon, params } from '../shared.js';
import FilmCard from '../components/FilmCard.vue';

const ALL_GENRES = (() => {
  const count = {};
  FILMS.forEach((f) => f.genres.forEach((g) => (count[g] = (count[g] || 0) + 1)));
  return Object.keys(count).sort((a, b) => count[b] - count[a] || a.localeCompare(b, "ru"));
})();

const ALL_COUNTRIES = (() => {
  const count = {};
  FILMS.forEach((f) => f.country.forEach((c) => (count[c] = (count[c] || 0) + 1)));
  return Object.keys(count).sort((a, b) => count[b] - count[a] || a.localeCompare(b, "ru"));
})();

const YEARS = FILMS.map((f) => f.year);
const MIN_YEAR = Math.min(...YEARS);
const MAX_YEAR = Math.max(...YEARS);

const initial = () => ({ genres: new Set(), countries: new Set(), minRating: 0, yearFrom: 0, yearTo: 0, sort: 'pop', q: '' });
const state = reactive(initial());
state.q = params.get('q') || '';
for (const genre of (params.get('genre') || '').split(',').filter(Boolean)) state.genres.add(genre);
if (params.get('country')) state.countries.add(params.get('country'));
if (+params.get('year')) state.yearFrom = state.yearTo = +params.get('year');
const years = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, index) => MAX_YEAR - index);
const showCountries = ref(false);
const countries = computed(() => showCountries.value ? ALL_COUNTRIES : ALL_COUNTRIES.slice(0, 6));
const sheet = ref(false);
const mobile = matchMedia('(max-width: 1080px)');
const closeOnResize = () => { if (!mobile.matches) sheet.value = false; };
const closeOnEscape = event => { if (event.key === 'Escape') sheet.value = false; };
onMounted(() => { mobile.addEventListener('change', closeOnResize); document.addEventListener('keydown', closeOnEscape); });
onUnmounted(() => { mobile.removeEventListener('change', closeOnResize); document.removeEventListener('keydown', closeOnEscape); if (sheet.value) document.body.style.overflow = ''; });
watch(sheet, open => { document.body.style.overflow = open ? 'hidden' : ''; });

const norm = (s) => s.toLowerCase().replace(/ё/g, "е");

const popularity = (f) => f.rating * 10 + Math.max(0, MAX_YEAR + 1 - f.year) * 0.6;

function currentList() {
  const q = norm(state.q.trim());
  let list = FILMS.filter((f) => {
    if (state.genres.size && !f.genres.some((g) => state.genres.has(g))) return false;
    if (state.countries.size && !f.country.some((c) => state.countries.has(c))) return false;
    if (f.rating < state.minRating) return false;
    if (state.yearFrom && f.year < state.yearFrom) return false;
    if (state.yearTo && f.year > state.yearTo) return false;
    if (q && !(norm(f.title).includes(q) || norm(f.orig).includes(q))) return false;
    return true;
  });
  const sorter = {
    pop: (a, b) => popularity(b) - popularity(a),
    rating: (a, b) => b.rating - a.rating || b.year - a.year,
    year: (a, b) => b.year - a.year || b.rating - a.rating,
    title: (a, b) => a.title.localeCompare(b.title, "ru"),
  }[state.sort];
  return list.sort(sorter);
}

const films = computed(currentList);
const bits = computed(() => {
  const bits = [];
  state.genres.forEach((g) => bits.push({ label: g, kind: "genre", v: g }));
  state.countries.forEach((c) => bits.push({ label: c, kind: "country", v: c }));
  if (state.minRating > 0) bits.push({ label: `рейтинг от ${state.minRating.toFixed(1)}`, kind: "rating" });
  if (state.yearFrom) bits.push({ label: `с ${state.yearFrom}`, kind: "yearFrom" });
  if (state.yearTo) bits.push({ label: `по ${state.yearTo}`, kind: "yearTo" });
  if (state.q) bits.push({ label: `«${state.q}»`, kind: "q" });
  return bits;
});
function toggle(values, value) { values.has(value) ? values.delete(value) : values.add(value); }
function fixYears(changed) {
  if (state.yearFrom && state.yearTo && state.yearTo < state.yearFrom) state[changed === 'from' ? 'yearTo' : 'yearFrom'] = 0;
}
function reset() { Object.assign(state, initial()); }
function clear(bit) {
  if (bit.kind === 'genre') state.genres.delete(bit.v);
  else if (bit.kind === 'country') state.countries.delete(bit.v);
  else if (bit.kind === 'rating') state.minRating = 0;
  else if (bit.kind === 'q') state.q = '';
  else state[bit.kind] = 0;
}
</script>

<template>
<div class="wrap">
  <div class="catalog-head">
    <div>
      <span class="eyebrow">каталог</span>
      <h1>Все фильмы</h1>
    </div>
    <div class="catalog-head__meta">
      <button class="btn btn--solid btn--sm filters-mobile-btn" id="filtersOpen" @click="sheet = true" :aria-expanded="sheet" aria-controls="filters" type="button">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3.5 6h17M6.5 12h11M10 18h4"/></svg>
        Фильтры <span class="tabs__count" id="filtersBadge">{{ bits.length }}</span>
      </button>
      <span class="results__count">Найдено <b id="foundCount">{{ films.length }}</b> из <span id="totalCount">{{ FILMS.length }}</span></span>
      <label class="sr-only" for="sortSelect">Сортировка</label>
      <select class="select" id="sortSelect" v-model="state.sort" style="width:216px">
        <option value="pop">По популярности</option>
        <option value="rating">По рейтингу</option>
        <option value="year">По дате выхода</option>
        <option value="title">По названию</option>
      </select>
    </div>
  </div>

  <div class="catalog">
    <div class="scrim filter-scrim" :class="{ 'is-open': sheet }" @click="sheet = false"></div>
    <aside class="filters" id="filters" :class="{ 'is-open': sheet }" aria-label="Фильтры каталога">
      <div class="filters__group">
        <div class="filters__label">Жанры <b id="genresCount">{{ state.genres.size ? `${state.genres.size} выбрано` : '' }}</b></div>
        <div class="chips" id="genreChips">
          <button v-for="g in ALL_GENRES" :key="g" class="chip" :class="{ 'is-on': state.genres.has(g) }" :aria-pressed="state.genres.has(g)" :data-genre="g" type="button" @click="toggle(state.genres, g)">{{ g }}</button>
        </div>
      </div>

      <div class="filters__group">
        <div class="filters__label">Рейтинг <b id="ratingLabel">{{ `от ${state.minRating.toFixed(1)}` }}</b></div>
        <input class="range" id="ratingRange" v-model.number="state.minRating" :style="{ '--fill': `${state.minRating / 9 * 100}%` }" type="range" min="0" max="9" step="0.5" aria-label="Минимальный рейтинг">
      </div>

      <div class="filters__group">
        <div class="filters__label">Год выхода</div>
        <div class="filters__pair">
          <label class="sr-only" for="yearFrom">Год от</label>
          <select class="select" id="yearFrom" v-model.number="state.yearFrom" @change="fixYears('from')"><option :value="0">с любого</option><option v-for="year in years" :key="year" :value="year">{{ year }}</option></select>
          <label class="sr-only" for="yearTo">Год до</label>
          <select class="select" id="yearTo" v-model.number="state.yearTo" @change="fixYears('to')"><option :value="0">по любой</option><option v-for="year in years" :key="year" :value="year">{{ year }}</option></select>
        </div>
      </div>

      <div class="filters__group">
        <div class="filters__label">Страна</div>
        <div class="chips" id="countryChips">
          <button v-for="c in countries" :key="c" class="chip" :class="{ 'is-on': state.countries.has(c) }" :aria-pressed="state.countries.has(c)" :data-country="c" type="button" @click="toggle(state.countries, c)">{{ c }}</button>
        </div>
        <button class="filters__more" id="countriesMore" @click="showCountries = !showCountries" type="button">{{ showCountries ? 'Свернуть' : 'Показать все страны' }}</button>
      </div>

      <div class="filters__foot">
        <button class="btn btn--ghost btn--block" id="resetFilters" @click="reset" type="button">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4.5 9.5A8 8 0 1 1 4 14"/><path d="M4 4v5.5h5.5"/></svg>
          Сбросить фильтры
        </button>
        <button class="btn btn--primary btn--block filters-mobile-btn" id="filtersApply" @click="sheet = false" type="button">Показать <span id="applyCount">{{ films.length }}</span></button>
      </div>
    </aside>

    <div class="results">
      <div v-if="state.q" class="results__bar" style="margin-top:-4px"><span class="mono">Поисковый запрос из шапки</span></div>
      <div v-if="bits.length" class="results__bar">
        <div class="activefilters" id="activeFilters">
          <button v-for="bit in bits" :key="bit.kind + bit.label" class="chip chip--removable is-on" :data-clear="bit.kind" type="button" @click="clear(bit)">{{ bit.label }}<span v-html="icon('x', 10)"></span></button>
          <button class="filters__more" data-clear="all" type="button" style="margin-left:4px" @click="reset">Очистить всё</button>
        </div>
        <div class="spacer"></div>
        <span class="mono" id="resultsNote"></span>
      </div>
      <div class="grid-films" id="catalogGrid" v-show="films.length">
          <FilmCard v-for="film in films" :key="film.id" :film="film" />
        </div>
      <div class="empty" id="catalogEmpty" v-show="!films.length">
        <span class="empty__icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M4.5 6.5A8 8 0 1 1 4 12"/><path d="M4 3.5v4h4"/><path d="M12 8.5V12l3 1.8"/></svg>
        </span>
        <h3>Под такие фильтры ничего нет</h3>
        <p>Снимите пару условий — например, минимальный рейтинг или страну.</p>
        <button class="btn btn--primary" id="emptyReset" @click="reset" type="button">Сбросить фильтры</button>
      </div>
    </div>
  </div>
</div>
</template>
