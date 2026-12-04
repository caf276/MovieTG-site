# -*- coding: utf-8 -*-
"""Сборщик прототипа MovieTG: общий каркас + тела страниц -> готовые .html"""
import os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(ROOT, "src")
OUT = os.path.abspath(os.path.join(ROOT, ".."))


def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()


BRAND = """<a class="brand" href="index.html" aria-label="MovieTG — на главную">
        <span class="brand__mark">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M4 4.6h6.1v6.1H4V4.6Zm9.9 0H20v6.1h-6.1V4.6ZM4 13.3h6.1v6.1H4v-6.1Zm9.9 3.05a3.05 3.05 0 1 0 6.1 0 3.05 3.05 0 0 0-6.1 0Z"/>
          </svg>
        </span>
        <span class="brand__word">MOVIE<span>TG</span></span>
      </a>"""

HEADER = """<header class="topbar" id="topbar">
      <div class="topbar__inner">
        {brand}
        <nav class="nav" aria-label="Основная навигация">
          <a class="nav__link" data-page="home" href="index.html">Главная</a>
          <a class="nav__link" data-page="catalog" href="catalog.html">Каталог</a>
          <a class="nav__link" data-page="rooms" href="index.html#rooms">Комнаты</a>
          <a class="nav__link" data-page="collections" href="index.html#collections">Подборки</a>
        </nav>
        <div class="topbar__actions">
          <button class="iconbtn" id="searchToggle" aria-expanded="false" aria-controls="searchPanel" aria-label="Поиск фильмов" title="Поиск — Ctrl K">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.2 16.2 21 21"/></svg>
          </button>
          <a class="userchip" href="profile.html" aria-label="Открыть профиль nika.frames">
            <span class="avatar"><img src="assets/avatars/nika.jpg" alt="" width="36" height="36"></span>
            <span class="userchip__nick">nika.frames</span>
          </a>
          <div class="authrow">
            <button class="btn btn--ghost btn--sm" data-auth="login" type="button">Войти</button>
            <button class="btn btn--primary btn--sm" data-auth="signup" type="button">Регистрация</button>
          </div>
        </div>
      </div>

      <div class="searchpanel" id="searchPanel" role="dialog" aria-label="Поиск фильмов">
        <div class="searchpanel__box">
          <div class="searchpanel__head">
            <div class="inputwrap">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.2 16.2 21 21"/></svg>
              <input class="input input--icon" id="searchInput" type="search" placeholder="Название, оригинальное имя или жанр" autocomplete="off" aria-label="Поисковый запрос">
            </div>
            <select class="select searchpanel__sort" id="searchSort" aria-label="Сортировка результатов">
              <option value="pop">По популярности</option>
              <option value="rating">По рейтингу</option>
              <option value="year">По дате выхода</option>
            </select>
          </div>
          <div class="searchpanel__filters" id="searchGenres" role="group" aria-label="Жанры"></div>
          <div class="searchpanel__body">
            <div class="searchpanel__grid" id="searchResults"></div>
            <div class="searchpanel__empty is-hidden" id="searchEmpty">Ничего не нашлось. Попробуйте другое название или снимите фильтр по жанру.</div>
          </div>
          <div class="searchpanel__foot">
            <span class="mono" id="searchCount">Найдено: 0</span>
            <a class="sechead__link" id="searchGoAll" href="catalog.html">Открыть каталог</a>
          </div>
        </div>
      </div>
    </header>"""

FOOTER = """<footer class="footer">
      <div class="wrap">
        <div class="footer__inner">
          <div class="footer__brand">
            {brand}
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
              <li><a href="#" data-auth="login">Вход</a></li>
              <li><a href="#" data-auth="signup">Регистрация</a></li>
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
            <button class="mono" data-guest type="button" style="letter-spacing:.08em">Гостевой вид</button>
            <button class="mono" data-logout type="button" style="letter-spacing:.08em">Выйти из аккаунта</button>
          </div>
        </div>
      </div>
    </footer>"""

TABBAR = """<nav class="tabbar" aria-label="Мобильная навигация">
      <div class="tabbar__inner">
        <a class="tabbar__link" data-page="home" href="index.html">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z"/></svg>
          Главная</a>
        <a class="tabbar__link" data-page="catalog" href="catalog.html">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3.5" y="4.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="4.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="14.5" width="7" height="5" rx="1.8"/><rect x="13.5" y="14.5" width="7" height="5" rx="1.8"/></svg>
          Каталог</a>
        <a class="tabbar__link" data-page="room" href="room.html">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M16 6.2a3 3 0 0 1 0 5.8M17.5 15.2c2 .6 3.2 2.2 3.2 4.3"/></svg>
          Комната</a>
        <a class="tabbar__link" data-page="profile" href="profile.html">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20.5c0-3.6 3.3-6 7.5-6s7.5 2.4 7.5 6"/></svg>
          Профиль</a>
      </div>
    </nav>"""

MODAL = """<div class="modal" id="authModal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="authTitle">
      <div class="modal__backdrop" data-auth-close></div>
      <div class="modal__panel">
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

        <div class="modal__form">
          <button class="modal__close" data-auth-close type="button" aria-label="Закрыть">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>

          <div class="authtabs" id="authTabs" data-mode="login">
            <span class="authtabs__pill" aria-hidden="true"></span>
            <button class="authtabs__btn is-on" data-mode="login" type="button">Вход</button>
            <button class="authtabs__btn" data-mode="signup" type="button">Регистрация</button>
          </div>

          <form class="authform" id="formLogin" novalidate>
            <div class="authform__head">
              <h3>Рады видеть снова</h3>
              <p>Войдите, чтобы вернуться в свои комнаты.</p>
            </div>
            <div class="field">
              <label class="field__label" for="loginEmail">E-mail</label>
              <input class="input" id="loginEmail" type="email" placeholder="you@movietg.ru" autocomplete="email" required>
            </div>
            <div class="field">
              <label class="field__label" for="loginPass">Пароль</label>
              <div class="inputwrap">
                <input class="input" id="loginPass" type="password" placeholder="Минимум 8 символов" autocomplete="current-password" required>
                <button class="inputwrap__action" data-toggle-pass type="button" aria-label="Показать пароль">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>
                </button>
              </div>
            </div>
            <div class="authform__row">
              <label class="check"><input type="checkbox" checked><span>Запомнить меня</span></label>
              <a class="authform__link" href="#">Забыли пароль?</a>
            </div>
            <button class="btn btn--primary btn--block btn--lg" type="submit">Войти</button>
            <div class="authform__sep">или</div>
            <div class="socialrow">
              <button class="btn btn--solid" type="button">VK ID</button>
              <button class="btn btn--solid" type="button">Google</button>
            </div>
            <p class="authform__row" style="justify-content:center;color:var(--text-mute);font-size:var(--t-xs)">
              Нет аккаунта?&nbsp;<a class="authform__link" href="#" data-switch="signup">Создать за минуту</a>
            </p>
          </form>

          <form class="authform" id="formSignup" style="display:none" novalidate>
            <div class="authform__head">
              <h3>Создать аккаунт</h3>
              <p>Ник, почта, пароль. Дальше — выбирайте фильм.</p>
            </div>
            <div class="field">
              <label class="field__label" for="signNick">Ник</label>
              <input class="input" id="signNick" type="text" placeholder="night.owl" autocomplete="nickname" required>
            </div>
            <div class="field">
              <label class="field__label" for="signEmail">E-mail</label>
              <input class="input" id="signEmail" type="email" placeholder="you@movietg.ru" autocomplete="email" required>
            </div>
            <div class="field">
              <label class="field__label" for="signPass">Пароль</label>
              <div class="inputwrap">
                <input class="input" id="signPass" type="password" placeholder="Минимум 8 символов" autocomplete="new-password" required>
                <button class="inputwrap__action" data-toggle-pass type="button" aria-label="Показать пароль">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>
                </button>
              </div>
            </div>
            <label class="check"><input type="checkbox" required><span>Согласен с <a href="#">условиями</a> и <a href="#">политикой конфиденциальности</a>. Мне есть 18 лет.</span></label>
            <button class="btn btn--primary btn--block btn--lg" type="submit">Создать аккаунт</button>
            <div class="authform__sep">или</div>
            <div class="socialrow">
              <button class="btn btn--solid" type="button">VK ID</button>
              <button class="btn btn--solid" type="button">Google</button>
            </div>
            <p class="authform__row" style="justify-content:center;color:var(--text-mute);font-size:var(--t-xs)">
              Уже есть аккаунт?&nbsp;<a class="authform__link" href="#" data-switch="login">Войти</a>
            </p>
          </form>
        </div>
      </div>
    </div>"""

SHELL = """<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0B0C10">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/css/core.css">
<link rel="stylesheet" href="assets/css/ui.css">
<link rel="stylesheet" href="assets/css/pages.css">
</head>
<body data-page="{page}">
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
    {header}
    <main class="page__main" id="main">
{body}
    </main>
    {footer}
  </div>

  {tabbar}
  {modal}

  <script src="assets/js/palette.js"></script>
  <script src="assets/js/data.js"></script>
  <script src="assets/js/ui.js"></script>
{scripts}
</body>
</html>
"""

PAGES = [
    ("index.html", "home", "MovieTG — смотреть кино вместе", "Комнаты совместного просмотра, каталог фильмов, подборки и синхронный плеер.", ["assets/js/home.js"]),
    ("catalog.html", "catalog", "Каталог фильмов — MovieTG", "Фильмы с фильтрами по жанру, рейтингу, году и стране.", ["assets/js/catalog.js"]),
    ("room.html", "room", "Комната «Ночь Дюны» — MovieTG", "Синхронный плеер, чат и участники комнаты.", ["assets/js/room.js"]),
    ("profile.html", "profile", "Профиль nika.frames — MovieTG", "Уровень, достижения и библиотека фильмов.", ["assets/js/profile.js"]),
    ("components.html", "components", "UI-кит — MovieTG", "Компонентная библиотека прототипа.", []),
]


def main():
    header = HEADER.format(brand=BRAND)
    footer = FOOTER.format(brand=BRAND)
    written = []
    for fname, page, title, desc, scripts in PAGES:
        src_path = os.path.join(SRC, fname.replace(".html", ".html"))
        if not os.path.exists(src_path):
            print("skip (no body):", fname)
            continue
        body = read(src_path)
        script_tags = "\n".join(f'  <script src="{s}"></script>' for s in scripts)
        html = SHELL.format(
            title=title, desc=desc, page=page, header=header, footer=footer,
            tabbar=TABBAR, modal=MODAL, body=body, scripts=script_tags,
        )
        with open(os.path.join(OUT, fname), "w", encoding="utf-8") as f:
            f.write(html)
        written.append(fname)
    print("written:", ", ".join(written))


if __name__ == "__main__":
    main()
