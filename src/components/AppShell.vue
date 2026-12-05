<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { FILMS, SORT_OPTIONS } from '../data.js'
import { icon, matchesFilm, notices, profile, session, toast } from '../shared.js'
import ChoiceMenu from './ChoiceMenu.vue'
import FilmCard from './FilmCard.vue'
import SocialWidget from './SocialWidget.vue'

const props = defineProps({ page: { type: String, required: true } })
const main = ref(null)
const stuck = ref(false)
const searchToggle = ref(null)
const searchBox = ref(null)
const searchInput = ref(null)
const searchOpen = ref(false)
const searchReady = ref(false)
const query = ref('')
const sort = ref('pop')
const searchSortOptions = SORT_OPTIONS.filter(option => option.value !== 'title')
const genre = ref('все')
const genres = ['все', ...new Set(FILMS.flatMap((film) => film.genres))].slice(0, 8)
const results = computed(() => {
  const films = FILMS.filter((film) => (
    (genre.value === 'все' || film.genres.includes(genre.value)) &&
    matchesFilm(film, query.value)
  ))
  if (sort.value === 'rating') films.sort((a, b) => b.rating - a.rating)
  if (sort.value === 'year') films.sort((a, b) => b.year - a.year)
  return films
})
const total = computed(() => results.value.length)
const catalogHref = computed(() => {
  const selected = genre.value === 'все' ? '' : `&genre=${encodeURIComponent(genre.value)}`
  return `catalog.html?q=${encodeURIComponent(query.value.trim())}${selected}`
})
const avatarSrc = computed(() => {
  const avatar = profile.avatar || 'nika'
  return /^[\w-]+$/.test(avatar) ? `assets/avatars/${avatar}.jpg` : avatar
})

const authOpen = ref(false)
const authMode = ref('login')
const loginEmail = ref(null)
const signNick = ref(null)
const loginPassVisible = ref(false)
const signPassVisible = ref(false)
const authPending = ref(null)
let focusTimer, submitTimer, logoutTimer, returnFocus

function scheduleFocus(target, delay) {
  clearTimeout(focusTimer)
  function focus(attempt = 0) {
    const input = target.value
    if (!input) return
    input.focus()
    // On a slow frame the visibility transition can still block the first focus.
    if (document.activeElement !== input && attempt < 4) {
      focusTimer = setTimeout(() => focus(attempt + 1), 80)
    }
  }
  focusTimer = setTimeout(focus, delay)
}

function openSearch() {
  if (authOpen.value) return
  searchReady.value = true
  searchOpen.value = true
  scheduleFocus(searchInput, 140)
}

function closeSearch(restoreFocus = false) {
  clearTimeout(focusTimer)
  searchOpen.value = false
  if (restoreFocus) searchToggle.value?.focus()
}

function onOutsideSearchClick(event) {
  if (!searchOpen.value || !(event.target instanceof Node)) return
  if (searchBox.value?.contains(event.target) || searchToggle.value?.contains(event.target)) return
  closeSearch(searchBox.value?.contains(document.activeElement))
}

function toggleSearch() {
  if (searchOpen.value) closeSearch(true)
  else openSearch()
}

function setAuthMode(mode) {
  authMode.value = mode === 'signup' ? 'signup' : 'login'
  scheduleFocus(authMode.value === 'signup' ? signNick : loginEmail, 180)
}

function openAuth(mode, trigger) {
  if (searchOpen.value) closeSearch()
  if (!authOpen.value) returnFocus = trigger || document.activeElement
  authOpen.value = true
  setAuthMode(mode)
}

function closeAuth() {
  if (!authOpen.value) return
  clearTimeout(focusTimer)
  authOpen.value = false
  const target = returnFocus
  returnFocus = null
  nextTick(() => { if (target?.isConnected) target.focus() })
}

function submitAuth(mode) {
  if (authPending.value) return
  authPending.value = mode
  submitTimer = setTimeout(() => {
    authPending.value = null
    closeAuth()
    session.guest = false
    toast(mode === 'signup' ? 'Аккаунт создан. Добро пожаловать в MovieTG' : 'С возвращением, Ника')
  }, 700)
}

function logout() {
  session.guest = true
  toast('Вы вышли из аккаунта')
  if (props.page === 'profile') {
    clearTimeout(logoutTimer)
    logoutTimer = setTimeout(() => { window.location.href = 'index.html' }, 500)
  }
}

function guestView() {
  session.guest = true
  toast('Гостевой вид: в шапке появились кнопки входа')
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function onKeydown(event) {
  if (event.defaultPrevented) return
  if (event.key === 'Escape') {
    if (authOpen.value) closeAuth()
    else if (searchOpen.value) closeSearch(true)
  } else if ((event.ctrlKey || event.metaKey) && ['k', 'к'].includes(event.key.toLowerCase()) && !authOpen.value) {
    event.preventDefault()
    openSearch()
  }
}

function onScroll() {
  stuck.value = window.scrollY > 12
}

// Page bodies retain their data hooks; bind them once at the slot boundary.
function onMainClick(event) {
  if (event.defaultPrevented || !(event.target instanceof Element)) return
  const trigger = event.target.closest('[data-auth], [data-logout], [data-guest], [data-rail-dir]')
  if (!trigger || !main.value?.contains(trigger)) return
  if (trigger.hasAttribute('data-auth')) {
    event.preventDefault()
    openAuth(trigger.dataset.auth, trigger)
  } else if (trigger.hasAttribute('data-logout')) {
    logout()
  } else if (trigger.hasAttribute('data-guest')) {
    event.preventDefault()
    guestView()
  } else {
    // The home rail has its controls in the section heading, next to the rail.
    const rail = trigger.closest('[data-rail]') || trigger.closest('.wrap')?.querySelector('[data-rail]')
    const track = rail?.querySelector('.rail__track')
    if (!track) return
    const direction = trigger.dataset.railDir === 'next' ? 1 : -1
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: 'smooth' })
  }
}

let observer
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('keydown', onKeydown)
  document.addEventListener('click', onOutsideSearchClick, true)
  watch(() => props.page, (page) => { document.body.dataset.page = page }, { immediate: true })
  watch(() => session.guest, (guest) => document.body.classList.toggle('is-guest', guest), { immediate: true })

  const items = main.value?.querySelectorAll('.reveal')
  if (!items?.length) return
  if ('IntersectionObserver' in window) {
    observer = new window.IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        target.classList.add('is-in')
        observer.unobserve(target)
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 })
    items.forEach((item) => observer.observe(item))
  } else {
    items.forEach((item) => item.classList.add('is-in'))
  }
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('keydown', onKeydown)
  document.removeEventListener('click', onOutsideSearchClick, true)
  observer?.disconnect()
  clearTimeout(focusTimer)
  clearTimeout(submitTimer)
  clearTimeout(logoutTimer)
})
</script>

<template>
  <div class="ambient" aria-hidden="true">
    <span class="ambient__blob ambient__blob--a"></span>
    <span class="ambient__blob ambient__blob--b"></span>
    <span class="ambient__blob ambient__blob--c"></span>
    <span class="ambient__beam"></span>
  </div>
  <div class="grain" aria-hidden="true"></div>
  <div class="vignette" aria-hidden="true"></div>

  <div class="page">
    <a class="sr-only" href="#main">Перейти к содержимому</a>
    <div class="scrim search-scrim" :class="{ 'is-open': searchOpen }" aria-hidden="true" @click="closeSearch(true)"></div>
    <header class="topbar" id="topbar" :class="{ 'is-stuck': stuck }">
      <div class="topbar__inner">
        <a class="brand" href="index.html" aria-label="MovieTG — на главную">
          <span class="brand__mark">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M4 4.6h6.1v6.1H4V4.6Zm9.9 0H20v6.1h-6.1V4.6ZM4 13.3h6.1v6.1H4v-6.1Zm9.9 3.05a3.05 3.05 0 1 0 6.1 0 3.05 3.05 0 0 0-6.1 0Z"/>
            </svg>
          </span>
          <span class="brand__word">MOVIE<span>TG</span></span>
        </a>
        <nav class="nav" aria-label="Основная навигация">
          <a class="nav__link" :class="{ 'is-active': page === 'home' }" data-page="home" href="index.html">Главная</a>
          <a class="nav__link" :class="{ 'is-active': page === 'catalog' || page === 'film' }" data-page="catalog" href="catalog.html">Каталог</a>
          <a class="nav__link" data-page="rooms" href="index.html#rooms">Комнаты</a>
          <a class="nav__link" data-page="collections" href="index.html#collections">Подборки</a>
          <a class="nav__link" :class="{ 'is-active': page === 'friends' }" :aria-current="page === 'friends' ? 'page' : null" data-page="friends" href="friends.html">Друзья</a>
        </nav>
        <div class="topbar__actions">
          <button class="iconbtn" id="searchToggle" ref="searchToggle" type="button" :aria-expanded="searchOpen" aria-controls="searchPanel" aria-label="Поиск фильмов" title="Поиск — Ctrl K" @click="toggleSearch">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.2 16.2 21 21"/></svg>
          </button>
          <a v-show="!session.guest" class="userchip" href="profile.html" :aria-label="`Открыть профиль ${profile.nick}`">
            <span class="avatar"><img :src="avatarSrc" alt="" width="36" height="36"></span>
            <span class="userchip__nick">{{ profile.nick }}</span>
          </a>
          <div v-show="session.guest" class="authrow">
            <button class="btn btn--ghost btn--sm" data-auth="login" type="button" @click="openAuth('login', $event.currentTarget)">Войти</button>
            <button class="btn btn--primary btn--sm" data-auth="signup" type="button" @click="openAuth('signup', $event.currentTarget)">Регистрация</button>
          </div>
        </div>
      </div>

      <div class="searchpanel" id="searchPanel" :class="{ 'is-open': searchOpen }" :aria-hidden="!searchOpen" role="dialog" aria-label="Поиск фильмов">
        <div class="searchpanel__box" ref="searchBox">
          <div class="searchpanel__head">
            <div class="inputwrap">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.2 16.2 21 21"/></svg>
              <input class="input input--icon" id="searchInput" ref="searchInput" v-model="query" type="search" placeholder="Название, оригинальное имя или жанр" autocomplete="off" aria-label="Поисковый запрос">
            </div>
            <ChoiceMenu id="searchSort" class="searchpanel__sort" label="Сортировка результатов" v-model="sort" :options="searchSortOptions" />
          </div>
          <div class="searchpanel__filters" id="searchGenres" role="group" aria-label="Жанры">
            <button v-for="item in genres" :key="item" class="chip" :class="{ 'is-on': item === genre }" :data-genre="item" :aria-pressed="item === genre" type="button" @click="genre = item">{{ item === 'все' ? 'Все' : item }}</button>
          </div>
          <div class="searchpanel__body">
            <div class="searchpanel__grid" id="searchResults" :data-ready="searchReady ? '1' : null">
              <template v-if="searchReady">
                <FilmCard v-for="film in results.slice(0, 12)" :key="film.id" :film="film" />
              </template>
            </div>
            <div class="searchpanel__empty" :class="{ 'is-hidden': !searchReady || total !== 0 }" id="searchEmpty">Ничего не нашлось. Попробуйте другое название или снимите фильтр по жанру.</div>
          </div>
          <div class="searchpanel__foot">
            <span class="mono" id="searchCount" aria-live="polite">{{ !searchReady ? 'Найдено: 0' : total > 12 ? `Показано 12 из ${total}` : `Найдено: ${total}` }}</span>
            <a class="sechead__link" id="searchGoAll" :href="searchReady ? catalogHref : 'catalog.html'">
              {{ searchReady && total > 12 ? `Все ${total} результатов в каталоге` : 'Открыть каталог' }}
              <svg v-if="searchReady" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
            </a>
          </div>
        </div>
      </div>
    </header>

    <main class="page__main" id="main" ref="main" @click="onMainClick">
      <slot />
    </main>

    <footer class="footer">
      <div class="wrap">
        <div class="footer__inner">
          <div class="footer__brand">
            <a class="brand" href="index.html" aria-label="MovieTG — на главную">
              <span class="brand__mark">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M4 4.6h6.1v6.1H4V4.6Zm9.9 0H20v6.1h-6.1V4.6ZM4 13.3h6.1v6.1H4v-6.1Zm9.9 3.05a3.05 3.05 0 1 0 6.1 0 3.05 3.05 0 0 0-6.1 0Z"/>
                </svg>
              </span>
              <span class="brand__word">MOVIE<span>TG</span></span>
            </a>
            <p>Совместный просмотр фильмов: комната, синхронный плеер и чат. Собрались — нажали play.</p>
            <div class="row" style="margin-top:18px;gap:8px">
              <span class="tag tag--accent">Прототип · v1.0</span>
            </div>
          </div>
          <div class="footer__col">
            <h4>Сервис</h4>
            <ul>
              <li><a href="index.html">Главная</a></li>
              <li><a href="catalog.html">Каталог</a></li>
              <li><a href="index.html#rooms">Открытые комнаты</a></li>
              <li><a href="index.html#collections">Подборки</a></li>
            </ul>
          </div>
          <div class="footer__col">
            <h4>Аккаунт</h4>
            <ul>
              <li><a href="profile.html">Профиль</a></li>
              <li><a href="#" data-auth="login" @click.prevent="openAuth('login', $event.currentTarget)">Вход</a></li>
              <li><a href="#" data-auth="signup" @click.prevent="openAuth('signup', $event.currentTarget)">Регистрация</a></li>
              <li><a href="components.html">UI-кит</a></li>
            </ul>
          </div>
          <div class="footer__col">
            <h4>О проекте</h4>
            <ul>
              <li><a href="#">Как работают комнаты</a></li>
              <li><a href="#">Правила сообщества</a></li>
              <li><a href="#">Поддержка</a></li>
              <li><a href="#">Для правообладателей</a></li>
            </ul>
          </div>
        </div>
        <div class="footer__bottom">
          <span>© 2026 MovieTG. Демонстрационный прототип интерфейса.</span>
          <div class="row">
            <button class="mono" data-guest type="button" style="letter-spacing:.08em" @click="guestView">Гостевой вид</button>
            <button v-show="!session.guest" class="mono" data-logout type="button" style="letter-spacing:.08em" @click="logout">Выйти из аккаунта</button>
          </div>
        </div>
      </div>
    </footer>
  </div>

  <nav class="tabbar" aria-label="Мобильная навигация">
    <div class="tabbar__inner">
      <a class="tabbar__link" :class="{ 'is-active': page === 'home' }" data-page="home" href="index.html">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z"/></svg>
        Главная</a>
      <a class="tabbar__link" :class="{ 'is-active': page === 'catalog' || page === 'film' }" data-page="catalog" href="catalog.html">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3.5" y="4.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="4.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="14.5" width="7" height="5" rx="1.8"/><rect x="13.5" y="14.5" width="7" height="5" rx="1.8"/></svg>
        Каталог</a>
      <a class="tabbar__link" :class="{ 'is-active': page === 'room' }" data-page="room" href="room.html">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M16 6.2a3 3 0 0 1 0 5.8M17.5 15.2c2 .6 3.2 2.2 3.2 4.3"/></svg>
        Комната</a>
      <a class="tabbar__link" :class="{ 'is-active': page === 'friends' }" :aria-current="page === 'friends' ? 'page' : null" data-page="friends" href="friends.html">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5M16 6.2a3 3 0 0 1 0 5.8M17.5 15.2c2 .6 3.2 2.2 3.2 4.3"/></svg>
        Друзья</a>
      <a class="tabbar__link" :class="{ 'is-active': page === 'profile' }" data-page="profile" href="profile.html">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20.5c0-3.6 3.3-6 7.5-6s7.5 2.4 7.5 6"/></svg>
        Профиль</a>
    </div>
  </nav>

  <SocialWidget :blocked="searchOpen || authOpen" @login="openAuth('login', $event)" />

  <div class="modal" id="authModal" :class="{ 'is-open': authOpen }" :aria-hidden="!authOpen" role="dialog" aria-modal="true" aria-labelledby="authTitle" @click.self="closeAuth">
    <div class="modal__backdrop" data-auth-close @click="closeAuth"></div>
    <div class="modal__panel" @click.self="closeAuth">
      <div class="modal__art">
        <div class="modal__artgrid" aria-hidden="true">
          <img src="assets/posters/dune-2.jpg" alt=""><img src="assets/posters/blade-runner-2049.jpg" alt="">
          <img src="assets/posters/past-lives.jpg" alt=""><img src="assets/posters/spirited-away.jpg" alt="">
          <img src="assets/posters/oppenheimer.jpg" alt=""><img src="assets/posters/la-la-land.jpg" alt="">
        </div>
        <div class="modal__artbody">
          <span class="eyebrow" style="margin-bottom:14px">MovieTG</span>
          <h2 id="authTitle">Смотреть вместе — не значит порознь</h2>
          <p>Одна комната, один таймкод и чат, в котором не нужно пересказывать, что происходит на экране.</p>
          <div class="modal__artstats">
            <div><b>412</b><span class="mono">часов в кино</span></div>
            <div><b>28</b><span class="mono">стран</span></div>
            <div><b>1 240</b><span class="mono">комнат сегодня</span></div>
          </div>
        </div>
      </div>

      <button class="modal__close" data-auth-close type="button" aria-label="Закрыть" @click="closeAuth">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>

      <div class="modal__form">
        <div class="authtabs" id="authTabs" :data-mode="authMode">
          <span class="authtabs__pill" aria-hidden="true"></span>
          <button class="authtabs__btn" :class="{ 'is-on': authMode === 'login' }" data-mode="login" type="button" @click="setAuthMode('login')">Вход</button>
          <button class="authtabs__btn" :class="{ 'is-on': authMode === 'signup' }" data-mode="signup" type="button" @click="setAuthMode('signup')">Регистрация</button>
        </div>

        <form v-show="authMode === 'login'" class="authform" id="formLogin" novalidate @submit.prevent="submitAuth('login')">
          <div class="authform__head">
            <h3>Рады видеть снова</h3>
            <p>Войдите, чтобы вернуться в свои комнаты.</p>
          </div>
          <div class="field">
            <label class="field__label" for="loginEmail">E-mail</label>
            <input class="input" id="loginEmail" ref="loginEmail" type="email" placeholder="you@movietg.ru" autocomplete="email" required>
          </div>
          <div class="field">
            <label class="field__label" for="loginPass">Пароль</label>
            <div class="inputwrap">
              <input class="input" id="loginPass" :type="loginPassVisible ? 'text' : 'password'" placeholder="Минимум 8 символов" autocomplete="current-password" required>
              <button class="inputwrap__action" data-toggle-pass type="button" :aria-label="loginPassVisible ? 'Скрыть пароль' : 'Показать пароль'" @click="loginPassVisible = !loginPassVisible" v-html="icon(loginPassVisible ? 'eyeOff' : 'eye', 17)"></button>
            </div>
          </div>
          <div class="authform__row">
            <label class="check"><input type="checkbox" checked><span>Запомнить меня</span></label>
            <a class="authform__link" href="#">Забыли пароль?</a>
          </div>
          <button class="btn btn--primary btn--block btn--lg" type="submit" :disabled="authPending !== null">{{ authPending === 'login' ? 'Подключаемся…' : 'Войти' }}</button>
          <div class="authform__sep">или</div>
          <div class="socialrow">
            <button class="btn btn--solid" type="button">VK ID</button>
            <button class="btn btn--solid" type="button">Google</button>
          </div>
          <p class="authform__row" style="justify-content:center;color:var(--text-mute);font-size:var(--t-xs)">
            Нет аккаунта?&nbsp;<a class="authform__link" href="#" data-switch="signup" @click.prevent="setAuthMode('signup')">Создать за минуту</a>
          </p>
        </form>

        <form v-show="authMode === 'signup'" class="authform" id="formSignup" novalidate @submit.prevent="submitAuth('signup')">
          <div class="authform__head">
            <h3>Создать аккаунт</h3>
            <p>Ник, почта, пароль. Дальше — выбирайте фильм.</p>
          </div>
          <div class="field">
            <label class="field__label" for="signNick">Ник</label>
            <input class="input" id="signNick" ref="signNick" type="text" placeholder="night.owl" autocomplete="nickname" required>
          </div>
          <div class="field">
            <label class="field__label" for="signEmail">E-mail</label>
            <input class="input" id="signEmail" type="email" placeholder="you@movietg.ru" autocomplete="email" required>
          </div>
          <div class="field">
            <label class="field__label" for="signPass">Пароль</label>
            <div class="inputwrap">
              <input class="input" id="signPass" :type="signPassVisible ? 'text' : 'password'" placeholder="Минимум 8 символов" autocomplete="new-password" required>
              <button class="inputwrap__action" data-toggle-pass type="button" :aria-label="signPassVisible ? 'Скрыть пароль' : 'Показать пароль'" @click="signPassVisible = !signPassVisible" v-html="icon(signPassVisible ? 'eyeOff' : 'eye', 17)"></button>
            </div>
          </div>
          <label class="check"><input type="checkbox" required><span>Согласен с <a href="#">условиями</a> и <a href="#">политикой конфиденциальности</a>. Мне есть 18 лет.</span></label>
          <button class="btn btn--primary btn--block btn--lg" type="submit" :disabled="authPending !== null">{{ authPending === 'signup' ? 'Подключаемся…' : 'Создать аккаунт' }}</button>
          <div class="authform__sep">или</div>
          <div class="socialrow">
            <button class="btn btn--solid" type="button">VK ID</button>
            <button class="btn btn--solid" type="button">Google</button>
          </div>
          <p class="authform__row" style="justify-content:center;color:var(--text-mute);font-size:var(--t-xs)">
            Уже есть аккаунт?&nbsp;<a class="authform__link" href="#" data-switch="login" @click.prevent="setAuthMode('login')">Войти</a>
          </p>
        </form>
      </div>
    </div>
  </div>

  <TransitionGroup tag="div" class="toasts" enter-from-class="toast--out" leave-to-class="toast--out">
    <div v-for="notice in notices" :key="notice.id" class="toast is-in" role="status">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path v-if="notice.kind === 'err'" d="M6 6l12 12M18 6 6 18"/>
        <path v-else d="M4.5 12.5 9.5 17.5 19.5 6.5"/>
      </svg>
      <span>{{ notice.text }}</span>
    </div>
  </TransitionGroup>
</template>

<style>
/* Leave the catalog filter sheet's scroll lock independent of the shell. */
body:has(.searchpanel.is-open, #authModal.is-open) {
  overflow: hidden;
}

.toast.is-in.toast--out {
  opacity: 0;
  transform: translateY(10px);
}

body.is-guest .page__main :is([data-login-only], [data-logout]),
body:not(.is-guest) .page__main [data-guest-only] {
  display: none;
}

@media (max-width: 768px) {
  /* Footer actions need to clear the fixed mobile bar at the end of the page. */
  .page > .footer {
    padding-bottom: calc(78px + env(safe-area-inset-bottom));
  }
}
</style>
