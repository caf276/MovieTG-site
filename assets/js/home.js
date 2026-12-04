/* ============================================================
   Главная: hero-слайды, ленты, комнаты, подборки
   ============================================================ */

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

function heroMetaHTML(f) {
  return `<span class="hero__score">${fmtRating(f.rating)}</span>
    <span class="sep"></span><span>${f.year}</span>
    <span class="sep"></span><span>${f.genres.slice(0, 2).join(" · ")}</span>
    <span class="sep"></span><span>${fmtRuntime(f.runtime)}</span>`;
}

function sessionProgress(room, film) {
  const elapsed = room.moment.split(":").reduce((seconds, chunk) => seconds * 60 + Number(chunk), 0);
  const duration = film.runtime * 60;
  const percent = Math.min(100, Math.round(elapsed / duration * 100));
  const total = `${String(Math.floor(film.runtime / 60)).padStart(2, "0")}:${String(film.runtime % 60).padStart(2, "0")}:00`;
  return `<span class="session-progress">
    <span class="session-progress__times"><span>${esc(room.moment)}</span><span>${total}</span></span>
    <progress max="100" value="${percent}" aria-label="Позиция просмотра"></progress>
  </span>`;
}

function initHero() {
  const dots = $$(".hero__dot");
  const title = $("#heroTitle");
  if (!dots.length || !title) return;
  const sessionCard = $("#heroSession");
  const featureRoom = ROOMS.find((r) => r.id === "night-of-dune");
  if (featureRoom) $("#heroSessionProgress").innerHTML = sessionProgress(featureRoom, filmById(featureRoom.film));

  function show(i) {
    const s = HERO_SLIDES[i];
    const f = filmById(s.id);
    const p = paletteOf(s.id);

    title.style.opacity = "0";
    title.style.transform = "translateY(8px)";
    setTimeout(() => {
      title.innerHTML = esc(f.title).replace(/: /, ":&nbsp;");
      $("#heroMeta").innerHTML = heroMetaHTML(f);
      $("#heroDesc").textContent = s.desc;
      $("#heroOriginal").textContent = f.orig;
      const hasSession = featureRoom?.film === f.id;
      sessionCard.hidden = !hasSession;
      $(".hero__social").hidden = !hasSession;
      $(".hero__actions a").href = hasSession ? "room.html" : `room.html?film=${f.id}`;
      $("#heroPoster").src = POSTER(s.id);
      $("#heroPoster").alt = `Постер «${f.title}»`;
      $("#heroReflect").src = POSTER(s.id);
      $(".hero").style.setProperty("--hero-glow", p[0] + "80");
      title.style.opacity = "";
      title.style.transform = "";
    }, 160);

    dots.forEach((d, k) => {
      d.classList.toggle("is-on", k === i);
      d.setAttribute("aria-selected", k === i ? "true" : "false");
    });
  }

  dots.forEach((d) => d.addEventListener("click", () => show(+d.dataset.slide)));
  show(0);
}

/* ---------- Ленты ---------- */
function renderContinue() {
  const host = $("#continueRail");
  if (!host) return;
  host.innerHTML = CONTINUE.map((c) => {
    const f = filmById(c.id);
    if (!f) return "";
    const p = paletteOf(c.id);
    return `<a class="contcard" href="room.html?film=${c.id}" style="--c1:${p[0]}">
      <span class="contcard__art">
        <img src="${POSTER(c.id)}" alt="" loading="lazy">
        <span class="contcard__play"><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12 8 5.2Z"/></svg></span>
        <span class="contcard__bar"><i style="width:${c.progress}%"></i></span>
      </span>
      <span class="contcard__body">
        <span class="contcard__title">${esc(f.title)}</span>
        <span class="contcard__meta">Осталось ${esc(c.left)} · ${c.progress}%</span>
      </span>
    </a>`;
  }).join("");
}

function renderPopular() {
  const host = $("#popularRail");
  if (!host) return;
  const list = [...FILMS].sort((a, b) => b.rating - a.rating).slice(0, 12);
  host.innerHTML = list.map((f) => filmCard(f)).join("");
  return list.map((f) => f.id);
}

function renderNew(exclude) {
  const host = $("#newGrid");
  if (!host) return;
  const list = FILMS.filter((f) => f.year >= 2023 && !exclude.includes(f.id))
    .sort((a, b) => b.year - a.year || b.rating - a.rating)
    .slice(0, 6);
  host.innerHTML = list.map((f) => filmCard(f)).join("");
}

/* ---------- Комнаты ---------- */
function renderRooms() {
  const host = $("#roomsGrid");
  if (!host) return;
  $("#openRoomsCount").textContent = `Открытых комнат: ${ROOMS.filter((r) => !r.private).length}`;
  host.innerHTML = ROOMS.map((r) => {
    const f = filmById(r.film);
    const u = USERS[r.host];
    const p = paletteOf(r.film);
    return `<article class="roomcard" style="--c1:${p[0]}">
      <a class="roomcard__art" href="room.html" aria-label="Войти в комнату ${esc(r.title)}">
        <img src="${POSTER(r.film)}" alt="Постер «${esc(f.title)}»" loading="lazy">
      </a>
      <div class="roomcard__body">
        <h3 class="roomcard__title">${r.private ? icon("lock", 14) : ""}${esc(r.title)}</h3>
        <div class="roomcard__host">
          <span class="avatar avatar--xs"><img src="assets/avatars/${u.avatar}.jpg" alt="" width="24" height="24"></span>
          <b>${esc(u.nick)}</b>
          ${icon("crown", 11, "crown")}
        </div>
        <div class="roomcard__facts">
          <span>${icon("users", 11)} ${r.members} в комнате</span>
          <span>${esc(r.mood)}</span>
        </div>
        ${sessionProgress(r, f)}
        <div class="roomcard__foot">
          <a class="btn ${r.private ? "btn--ghost" : "btn--primary"} btn--sm" href="room.html">
            ${r.private ? "По приглашению" : "Войти"}
          </a>
        </div>
      </div>
    </article>`;
  }).join("");
}

/* ---------- Подборки ---------- */
function renderCollections() {
  const host = $("#collectionsGrid");
  if (!host) return;
  host.innerHTML = COLLECTIONS.map((c) => `
    <a class="collection" href="catalog.html">
      <span class="collection__stack" aria-hidden="true">
        ${c.films.slice(0, 3).map((id) => `<img src="${POSTER(id)}" alt="" loading="lazy">`).join("")}
      </span>
      <span class="collection__body">
        <span class="collection__count">${c.films.length} фильмов</span>
        <span class="collection__title">${esc(c.title)}</span>
        <span class="collection__desc">${esc(c.desc)}</span>
      </span>
    </a>`).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  initHero();
  renderContinue();
  const popular = renderPopular() || [];
  renderNew(popular);
  renderRooms();
  renderCollections();

  const add = $("[data-add-list]");
  if (add) {
    add.addEventListener("click", () => {
      const on = add.dataset.on === "1";
      add.dataset.on = on ? "0" : "1";
      add.innerHTML = on
        ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> В список`
        : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg> В «Буду смотреть»`;
      toast(on ? "Убрано из списка" : "Добавлено в «Буду смотреть»");
    });
  }
});
