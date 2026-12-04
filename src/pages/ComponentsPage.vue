<script setup>
import { toast } from '../shared.js';
</script>

<template>
<div class="wrap kit">
  <header class="kit__head">
    <span class="eyebrow">ui kit · v1.0</span>
    <h1>Компонентная библиотека</h1>
    <p>Всё, из чего собраны четыре страницы: токены, типографика, состояния контролов. Каждый элемент на этой странице — живой, а не картинка.</p>
  </header>

  <!-- 01 Палитра -->
  <section class="kit__block">
    <div class="kit__label">01 — Палитра и токены</div>
    <div class="swatches">
      <div class="sw"><span class="sw__chip" style="background:#0B0C10"></span><b>#0B0C10</b><span>Основной фон</span></div>
      <div class="sw"><span class="sw__chip" style="background:#1F2833"></span><b>#1F2833</b><span>Дополнительный</span></div>
      <div class="sw"><span class="sw__chip" style="background:#66FCF1"></span><b>#66FCF1</b><span>Акцент / действие</span></div>
      <div class="sw"><span class="sw__chip" style="background:#F0B67F"></span><b>#F0B67F</b><span>Золото: ранг, корона</span></div>
      <div class="sw"><span class="sw__chip" style="background:#FF4D5E"></span><b>#FF4D5E</b><span>Live / ошибка</span></div>
      <div class="sw"><span class="sw__chip" style="background:#101319"></span><b>#101319</b><span>Поверхность панели</span></div>
      <div class="sw"><span class="sw__chip" style="background:#EDF1F5"></span><b>#EDF1F5</b><span>Основной текст</span></div>
      <div class="sw"><span class="sw__chip" style="background:#7C8794"></span><b>#7C8794</b><span>Вторичный текст</span></div>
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
    <div class="kit__label">02 — Типографика</div>
    <div class="kit__type">
      <div>
        <span class="kit__hint">Display · Unbounded 800</span>
        <div class="kit__display">Смотреть вместе</div>
      </div>
      <div>
        <span class="kit__hint">H2 · Unbounded 800</span>
        <div style="font-family:var(--f-display);font-weight:800;font-size:var(--t-h2);letter-spacing:-.02em">Открытые комнаты</div>
      </div>
      <div>
        <span class="kit__hint">Body · Manrope 400</span>
        <p style="color:var(--text-dim);max-width:60ch">Комната подстраивает таймкод под каждого участника: войти можно с любой минуты, и плеер сам догонит ведущего. Текст набран Manrope — нейтральный гротеск, который не спорит с постером.</p>
      </div>
      <div>
        <span class="kit__hint">Micro · JetBrains Mono 400</span>
        <div class="mono">01:24:38 · 8.5 · 5 участников · live</div>
      </div>
    </div>
  </section>

  <!-- 03 Кнопки -->
  <section class="kit__block">
    <div class="kit__label">03 — Кнопки</div>
    <div class="kit__row">
      <button class="btn btn--primary" type="button">Смотреть вместе</button>
      <button class="btn btn--solid" type="button">В список</button>
      <button class="btn btn--ghost" type="button">Пригласить</button>
      <button class="btn btn--quiet" type="button">Отмена</button>
      <button class="btn btn--gold" type="button">Открыть титул</button>
      <button class="btn btn--danger" type="button">Закрыть комнату</button>
    </div>
    <div class="kit__row" style="margin-top:14px">
      <button class="btn btn--primary btn--sm" type="button">Small</button>
      <button class="btn btn--primary" type="button">Default</button>
      <button class="btn btn--primary btn--lg" type="button">Large</button>
      <button class="btn btn--primary" type="button" disabled>Disabled</button>
      <button class="iconbtn" type="button" aria-label="Поиск">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.2 16.2 21 21"/></svg>
      </button>
    </div>
  </section>

  <!-- 04 Поля -->
  <section class="kit__block">
    <div class="kit__label">04 — Поля и контролы</div>
    <div class="kit__grid2">
      <div class="field">
        <label class="field__label" for="k1">E-mail</label>
        <input class="input" id="k1" placeholder="you@movietg.ru">
      </div>
      <div class="field">
        <label class="field__label" for="k2">Пароль</label>
        <div class="inputwrap">
          <input class="input" id="k2" type="password" value="kino2026">
          <button class="inputwrap__action" data-toggle-pass type="button" aria-label="Показать пароль">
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
        <select class="select" id="k4">
          <option>По рейтингу</option>
          <option>По дате выхода</option>
        </select>
      </div>
      <div class="field">
        <label class="field__label" for="k5">Комментарий</label>
        <textarea class="textarea" id="k5" rows="2" placeholder="Что сказать участникам?"></textarea>
      </div>
      <div class="field">
        <span class="field__label">Минимальный рейтинг</span>
        <input class="range" type="range" min="0" max="9" step="0.5" value="6.5" style="--fill:72%" aria-label="Рейтинг">
        <span class="mono" style="text-transform:none;letter-spacing:.02em">значение: 6.5</span>
      </div>
    </div>
    <div class="kit__row" style="margin-top:18px">
      <label class="check"><input type="checkbox" checked><span>Запомнить меня</span></label>
      <label class="switch"><input type="checkbox" checked><span>Скрывать спойлеры</span></label>
    </div>
  </section>

  <!-- 05 Чипы и теги -->
  <section class="kit__block">
    <div class="kit__label">05 — Чипы, теги, статусы</div>
    <div class="kit__row">
      <button class="chip is-on" type="button">фантастика</button>
      <button class="chip" type="button">драма</button>
      <button class="chip" type="button">аниме</button>
      <button class="chip chip--removable is-on" type="button">рейтинг от 8.0 <span>✕</span></button>
    </div>
    <div class="kit__row" style="margin-top:14px">
      <span class="tag tag--live"><span class="dot"></span>в эфире</span>
      <span class="tag tag--accent">открытая</span>
      <span class="tag tag--gold">Режиссёр II</span>
      <span class="tag">2024</span>
      <span class="tag"><span class="dot dot--accent"></span>онлайн</span>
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
    <div class="kit__label">06 — Карточки</div>
    <div class="kit__cards">
      <article class="film" style="--c1:#371A0A">
        <span class="film__glow" aria-hidden="true"></span>
        <a class="film__art" href="room.html?film=dune-2">
          <img src="assets/posters/dune-2.jpg" alt="Постер «Дюна: Часть вторая»">
          <span class="film__rate">★ 8.5</span>
          <span class="film__flag film__flag--status">Смотрю</span>
          <span class="film__progress"><i style="width:51%"></i></span>
        </a>
        <div>
          <a class="film__title" href="room.html?film=dune-2">Дюна: Часть вторая</a>
          <div class="film__meta"><span>2024</span><i></i><span>фантастика</span></div>
        </div>
      </article>

      <article class="roomcard" style="--c1:#071E42">
        <a class="roomcard__art" href="room.html"><img src="assets/posters/blade-runner-2049.jpg" alt=""></a>
        <div class="roomcard__body">
          <div class="roomcard__facts"><span style="color:var(--live)"><span class="dot"></span>в эфире</span><span>01:24:38</span></div>
          <h3 class="roomcard__title">Ночь Дюны</h3>
          <div class="roomcard__host">
            <span class="avatar avatar--xs"><img src="assets/avatars/nika.jpg" alt=""></span>
            <b>nika.frames</b>
            <span class="crown"><svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 8.5 8 12l4-6 4 6 4.5-3.5-1.6 9.5H5.1L3.5 8.5Z"/></svg></span>
          </div>
          <div class="roomcard__facts"><span>5 в комнате</span></div>
          <div class="roomcard__foot"><a class="btn btn--primary btn--sm" href="room.html">Войти</a></div>
        </div>
      </article>

      <article class="ach ach--gold">
        <span class="ach__icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 8.5 8 12l4-6 4 6 4.5-3.5-1.6 9.5H5.1L3.5 8.5Z"/></svg></span>
        <div class="ach__body">
          <div class="ach__name">Хозяин вечера</div>
          <div class="ach__desc">Провёл 25 комнат с 3+ участниками</div>
        </div>
      </article>
    </div>
  </section>

  <!-- 07 Навигация -->
  <section class="kit__block">
    <div class="kit__label">07 — Навигация</div>
    <div class="tabs" role="tablist">
      <button class="tabs__btn is-on" type="button">Смотрю <span class="tabs__count">4</span></button>
      <button class="tabs__btn" type="button">Буду смотреть <span class="tabs__count">6</span></button>
      <button class="tabs__btn" type="button">Просмотрено <span class="tabs__count">12</span></button>
      <button class="tabs__btn" type="button">Забросил <span class="tabs__count">2</span></button>
    </div>
    <div class="kit__row" style="margin-top:18px">
      <div class="segmented" style="max-width:280px">
        <button class="segmented__btn is-on" type="button">Открытая</button>
        <button class="segmented__btn" type="button">Приватная</button>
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
    <div class="kit__label">08 — Оверлеи</div>
    <p style="color:var(--text-dim);max-width:62ch;margin-bottom:16px">Авторизация и регистрация живут в одном модальном окне с размытым затемнением. Внутри — переключатель режима, поля с состояниями ошибки и вход через VK ID / Google.</p>
    <div class="kit__row">
      <button class="btn btn--primary" type="button" data-auth="login">Открыть «Вход»</button>
      <button class="btn btn--ghost" type="button" data-auth="signup">Открыть «Регистрация»</button>
      <button class="btn btn--quiet" type="button" @click="toast('Ссылка скопирована')">Показать тост</button>
    </div>
  </section>

  <!-- 09 Состояния -->
  <section class="kit__block">
    <div class="kit__label">09 — Пустые состояния</div>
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
