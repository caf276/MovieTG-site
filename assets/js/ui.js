/* ============================================================
   MovieTG — Общая логика интерфейса
   Шапка, поиск, модальное окно авторизации, тосты, карточки.
   ============================================================ */

/* ---------- Иконки (один набор, stroke 1.6) ---------- */
const ICON_PATHS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M16.2 16.2 21 21"/>',
  play: '<path d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
  chevDown: '<path d="m6 9.5 6 6 6-6"/>',
  chevLeft: '<path d="M14.5 6 8.5 12l6 6"/>',
  chevRight: '<path d="M9.5 6l6 6-6 6"/>',
  arrowRight: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  star: '<path d="m12 3.6 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.9l6-.8L12 3.6Z" fill="currentColor" stroke="none"/>',
  crown: '<path d="M3.5 8.5 8 12l4-6 4 6 4.5-3.5-1.6 9.5H5.1L3.5 8.5Z" fill="currentColor" stroke="none"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><path d="M16 6.2a3 3 0 0 1 0 5.8M17.5 15.2c2 .6 3.2 2.2 3.2 4.3"/>',
  chat: '<path d="M20.5 12.2c0 4-3.8 7.2-8.5 7.2-1.2 0-2.3-.2-3.3-.6L4 20.5l1.2-3.4A6.7 6.7 0 0 1 3.5 12.2C3.5 8.2 7.3 5 12 5s8.5 3.2 8.5 7.2Z"/>',
  send: '<path d="M20.5 3.5 3.8 10.2l6.3 2.6 2.6 6.3L20.5 3.5Z"/>',
  volume: '<path d="M11 5 6.5 9H3v6h3.5L11 19V5Z"/><path d="M15.2 8.8a4.5 4.5 0 0 1 0 6.4M18 6a8.5 8.5 0 0 1 0 12"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  gear: '<circle cx="12" cy="12" r="3.1"/><path d="M12 3v2.2M12 18.8V21M4.2 7.5l1.9 1.1M17.9 15.4l1.9 1.1M4.2 16.5l1.9-1.1M17.9 8.6l1.9-1.1"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3h-6A3.5 3.5 0 0 0 3 6.5v6A2.5 2.5 0 0 0 5.5 15"/>',
  link: '<path d="M10 13.5a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 1 0-5.7-5.7L11.5 6.3"/><path d="M14 10.5a4 4 0 0 0-5.7 0L5.5 13.3a4 4 0 1 0 5.7 5.7l1.3-1.3"/>',
  eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeOff: '<path d="M4 4l16 16"/><path d="M9.9 5.9A9.6 9.6 0 0 1 12 5.8c6 0 9.5 6.2 9.5 6.2a17 17 0 0 1-3.4 4.1M6.4 7.7A16.8 16.8 0 0 0 2.5 12S6 18.2 12 18.2c1.2 0 2.3-.2 3.3-.6"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  unlock: '<rect x="4.5" y="10.5" width="15" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 7.6-1.8"/>',
  moon: '<path d="M20 14.2A8.4 8.4 0 0 1 9.8 4 8.5 8.5 0 1 0 20 14.2Z"/>',
  flame: '<path d="M12 21c3.6 0 6-2.4 6-5.6 0-4.2-4.3-6.2-4.3-9.4 0-1-.4-2-1-2.8-1.2 3.2-4 4.4-4 8.2 0 1 .3 1.9.8 2.7-1.3-.3-2.2-1.4-2.2-2.9-1 1.2-1.6 2.8-1.6 4.4C6.7 18.6 8.9 21 12 21Z"/>',
  film: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7.5 4.5v15M16.5 4.5v15M3 9.5h4.5M3 14.5h4.5M16.5 9.5H21M16.5 14.5H21"/>',
  reset: '<path d="M4.5 9.5A8 8 0 1 1 4 14"/><path d="M4 4v5.5h5.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
  filter: '<path d="M3.5 6h17M6.5 12h11M10 18h4"/>',
  user: '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20.5c0-3.6 3.3-6 7.5-6s7.5 2.4 7.5 6"/>',
  edit: '<path d="M15.5 4.5 19.5 8.5 8.8 19.2 4 20l.8-4.8L15.5 4.5Z"/>',
  share: '<circle cx="17.5" cy="6" r="2.8"/><circle cx="6.5" cy="12" r="2.8"/><circle cx="17.5" cy="18" r="2.8"/><path d="M9 10.8l6-3.2M9 13.2l6 3.2"/>',
  bell: '<path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.5 5.5 1.5 5.5H5S6.5 14 6.5 10Z"/><path d="M10 18.5a2.2 2.2 0 0 0 4 0"/>',
};

function icon(name, size = 18, cls = "") {
  const p = ICON_PATHS[name] || "";
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
window.icon = icon;

/* ---------- Хелперы ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
window.$ = $;
window.$$ = $$;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
window.esc = esc;

const filmById = (id) => (window.FILMS || []).find((f) => f.id === id);
window.filmById = filmById;

const paletteOf = (id) => (window.PALETTE && window.PALETTE[id]) || ["#1F2833", "#0B0C10"];
window.paletteOf = paletteOf;

/* ---------- Карточка фильма ---------- */
function filmCard(film, opts = {}) {
  if (!film) return "";
  const p = paletteOf(film.id);
  const href = opts.href || `room.html?film=${film.id}`;
  const flag = opts.flag ? `<span class="film__flag ${opts.flagClass || ""}">${esc(opts.flag)}</span>` : "";
  const progress = typeof opts.progress === "number"
    ? `<span class="film__progress"><i style="width:${opts.progress}%"></i></span>` : "";
  const metaBits = opts.meta !== false
    ? `<div class="film__meta"><span>${film.year}</span><i></i><span>${esc(film.genres[0])}</span>${
        opts.extraMeta ? `<i></i><span>${esc(opts.extraMeta)}</span>` : ""}</div>` : "";
  return `<article class="film" style="--c1:${p[0]};--c2:${p[1]}" data-id="${film.id}">
    <span class="film__glow" aria-hidden="true"></span>
    <a class="film__art" href="${href}" aria-label="${esc(film.title)} — открыть комнату">
      <img src="${POSTER(film.id)}" alt="Постер «${esc(film.title)}»" loading="lazy" width="520" height="780">
      <span class="film__rate">${icon("star", 11)}${film.rating.toFixed(1)}</span>
      ${flag}
      ${progress}
    </a>
    <div>
      <a class="film__title" href="${href}">${esc(film.title)}</a>
      ${metaBits}
    </div>
  </article>`;
}
window.filmCard = filmCard;

/* ---------- Тосты ---------- */
function toast(text, kind = "ok") {
  let host = $(".toasts");
  if (!host) {
    host = document.createElement("div");
    host.className = "toasts";
    document.body.appendChild(host);
  }
  const el = document.createElement("div");
  el.className = "toast";
  el.setAttribute("role", "status");
  el.innerHTML = `${icon(kind === "err" ? "x" : "check", 17)}<span>${esc(text)}</span>`;
  host.appendChild(el);
  requestAnimationFrame(() => el.classList.add("is-in"));
  setTimeout(() => {
    el.classList.remove("is-in");
    setTimeout(() => el.remove(), 320);
  }, 3200);
}
window.toast = toast;

/* ---------- Сессия ---------- */
const SESSION_KEY = "mtg:mode";
const session = {
  get mode() {
    return localStorage.getItem(SESSION_KEY) || "user";
  },
  set(mode) {
    localStorage.setItem(SESSION_KEY, mode);
    applySession();
  },
  get isGuest() {
    return this.mode === "guest";
  },
};

function applySession() {
  const guest = session.isGuest;
  document.body.classList.toggle("is-guest", guest);
  $$(".userchip").forEach((el) => (el.style.display = guest ? "none" : ""));
  $$(".authrow").forEach((el) => (el.style.display = guest ? "" : "none"));
  $$("[data-logout]").forEach((el) => (el.style.display = guest ? "none" : ""));
  $$("[data-login-only]").forEach((el) => (el.style.display = guest ? "none" : ""));
  $$("[data-guest-only]").forEach((el) => (el.style.display = guest ? "" : "none"));
}
window.applySession = applySession;

/* ---------- Шапка: прилипание ---------- */
function initSticky() {
  const bar = $(".topbar");
  if (!bar) return;
  const onScroll = () => bar.classList.toggle("is-stuck", window.scrollY > 12);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/* ---------- Панель поиска ---------- */
function initSearch() {
  const toggle = $("#searchToggle");
  const panel = $("#searchPanel");
  if (!toggle || !panel) return;

  const scrim = document.createElement("div");
  scrim.className = "scrim search-scrim";
  $(".topbar").before(scrim);

  const input = $("#searchInput");
  const grid = $("#searchResults");
  const counter = $("#searchCount");
  const empty = $("#searchEmpty");
  const genres = $("#searchGenres");
  const sortSel = $("#searchSort");
  const goAll = $("#searchGoAll");

  let activeGenre = "все";
  const GENRES = ["все", ...new Set(window.FILMS.flatMap((f) => f.genres))].slice(0, 8);

  genres.innerHTML = GENRES.map(
    (g) => `<button class="chip ${g === "все" ? "is-on" : ""}" data-genre="${esc(g)}">${esc(g === "все" ? "Все" : g)}</button>`
  ).join("");

  const norm = (s) => s.toLowerCase().replace(/ё/g, "е");

  function run() {
    const q = norm(input.value.trim());
    let list = window.FILMS.filter((f) => {
      const hitQ = !q || norm(f.title).includes(q) || norm(f.orig).includes(q) || norm(f.genres.join(" ")).includes(q);
      const hitG = activeGenre === "все" || f.genres.includes(activeGenre);
      return hitQ && hitG;
    });
    if (sortSel.value === "rating") list.sort((a, b) => b.rating - a.rating);
    if (sortSel.value === "year") list.sort((a, b) => b.year - a.year);
    const total = list.length;
    list = list.slice(0, 12);
    grid.innerHTML = list.map((f) => filmCard(f, { meta: true })).join("");
    counter.textContent = total > 12 ? `Показано 12 из ${total}` : `Найдено: ${total}`;
    empty.classList.toggle("is-hidden", total !== 0);
    goAll.href = `catalog.html?q=${encodeURIComponent(input.value.trim())}${activeGenre !== "все" ? `&genre=${encodeURIComponent(activeGenre)}` : ""}`;
    goAll.innerHTML = total > 12 ? `Все ${total} результатов в каталоге ${icon("arrowRight", 14)}` : `Открыть каталог ${icon("arrowRight", 14)}`;
  }

  function open() {
    panel.classList.add("is-open");
    scrim.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    if (!grid.dataset.ready) {
      run();
      grid.dataset.ready = "1";
    }
    setTimeout(() => input.focus(), 140);
  }

  function close() {
    panel.classList.remove("is-open");
    scrim.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  toggle.addEventListener("click", () => (panel.classList.contains("is-open") ? close() : open()));
  scrim.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("is-open")) {
      close();
      toggle.focus();
    }
    if ((e.key === "k" || e.key === "к") && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      open();
    }
  });
  input.addEventListener("input", run);
  sortSel.addEventListener("change", run);
  genres.addEventListener("click", (e) => {
    const b = e.target.closest("[data-genre]");
    if (!b) return;
    activeGenre = b.dataset.genre;
    $$("[data-genre]", genres).forEach((x) => x.classList.toggle("is-on", x === b));
    run();
  });
}

/* ---------- Модальное окно авторизации ---------- */
function initAuth() {
  const modal = $("#authModal");
  if (!modal) return;
  const tabs = $("#authTabs");
  const forms = { login: $("#formLogin"), signup: $("#formSignup") };
  const lastFocus = { el: null };

  function setMode(mode) {
    tabs.dataset.mode = mode;
    $$(".authtabs__btn", tabs).forEach((b) => b.classList.toggle("is-on", b.dataset.mode === mode));
    forms.login.style.display = mode === "login" ? "" : "none";
    forms.signup.style.display = mode === "signup" ? "flex" : "none";
    const first = (mode === "login" ? forms.login : forms.signup).querySelector("input");
    if (first) setTimeout(() => first.focus(), 180);
  }

  function open(mode = "login") {
    lastFocus.el = document.activeElement;
    setMode(mode);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function close() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocus.el) lastFocus.el.focus();
  }

  $$("[data-auth]").forEach((btn) =>
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      open(btn.dataset.auth);
    })
  );
  $$("[data-auth-close]").forEach((b) => b.addEventListener("click", close));
  modal.addEventListener("click", (e) => {
    if (e.target.matches(".modal__backdrop") || e.target.contains(modal.querySelector(".modal__panel"))) return close();
    if (e.target.classList.contains("modal__panel")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) close();
  });
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode]");
    if (b) setMode(b.dataset.mode);
  });
  $$("[data-switch]", modal).forEach((b) =>
    b.addEventListener("click", (e) => {
      e.preventDefault();
      setMode(b.dataset.switch);
    })
  );

  // Показать/скрыть пароль
  $$("[data-toggle-pass]", modal).forEach((b) =>
    b.addEventListener("click", () => {
      const inp = b.parentElement.querySelector("input");
      const isPass = inp.type === "password";
      inp.type = isPass ? "text" : "password";
      b.innerHTML = icon(isPass ? "eyeOff" : "eye", 17);
      b.setAttribute("aria-label", isPass ? "Скрыть пароль" : "Показать пароль");
    })
  );

  Object.values(forms).forEach((form) =>
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const btn = form.querySelector("[type=submit]");
      const label = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Подключаемся…";
      setTimeout(() => {
        btn.disabled = false;
        btn.textContent = label;
        session.set("user");
        close();
        toast(form.id === "formSignup" ? "Аккаунт создан. Добро пожаловать в MovieTG" : "С возвращением, Ника");
      }, 700);
    })
  );

  $$("[data-logout]").forEach((b) =>
    b.addEventListener("click", () => {
      session.set("guest");
      toast("Вы вышли из аккаунта");
      if (document.body.dataset.page === "profile") setTimeout(() => (location.href = "index.html"), 500);
    })
  );
  $$("[data-guest]").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.preventDefault();
      session.set("guest");
      toast("Гостевой вид: в шапке появились кнопки входа");
      window.scrollTo({ top: 0, behavior: "smooth" });
    })
  );

  window.openAuth = open;
}

/* ---------- Появление секций ---------- */
function initReveal() {
  const items = $$(".reveal");
  if (!items.length) return;
  if (!("IntersectionObserver" in window)) {
    items.forEach((i) => i.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
  );
  items.forEach((i) => io.observe(i));
}

/* ---------- Карусели ---------- */
function initRails() {
  $$("[data-rail]").forEach((rail) => {
    const track = $(".rail__track", rail);
    if (!track) return;
    $$("[data-rail-dir]", rail).forEach((btn) =>
      btn.addEventListener("click", () => {
        const dir = btn.dataset.railDir === "next" ? 1 : -1;
        track.scrollBy({ left: dir * track.clientWidth * 0.8, behavior: "smooth" });
      })
    );
  });
}

/* ---------- Общая инициализация ---------- */
document.addEventListener("DOMContentLoaded", () => {
  applySession();
  initSticky();
  initSearch();
  initAuth();
  initReveal();
  initRails();

  // Активный пункт нижней навигации
  const page = document.body.dataset.page;
  $$(".tabbar__link").forEach((l) => l.classList.toggle("is-active", l.dataset.page === page));
  $$(".nav__link").forEach((l) => l.classList.toggle("is-active", l.dataset.page === page));
});
