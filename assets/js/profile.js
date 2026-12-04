/* ============================================================
   Профиль: достижения, библиотека, режим редактирования
   ============================================================ */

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

let activeTab = "watching";

function renderAch() {
  const host = $("#achGrid");
  if (!host) return;
  host.innerHTML = ACHIEVEMENTS.map((a) => `
    <article class="ach ${a.locked ? "ach--locked" : ""} ${a.gold ? "ach--gold" : ""}">
      <span class="ach__icon">${icon(a.icon, 18)}</span>
      <div class="ach__body">
        <div class="ach__name">${esc(a.name)}</div>
        <div class="ach__desc">${esc(a.desc)}</div>
      </div>
    </article>`).join("");
}

function renderTabs() {
  const host = $("#libTabs");
  if (!host) return;
  host.innerHTML = TABS.map((t) => {
    const n = (LIBRARY[t.key] || []).length;
    return `<button class="tabs__btn ${t.key === activeTab ? "is-on" : ""}" data-tab="${t.key}" role="tab"
      aria-selected="${t.key === activeTab}" type="button">${esc(t.label)}<span class="tabs__count">${n}</span></button>`;
  }).join("");
}

function historyCard(item) {
  const f = filmById(item.id);
  if (!f) return "";
  const p = paletteOf(f.id);
  return `<article class="film" style="--c1:${p[0]}">
    <span class="film__glow" aria-hidden="true"></span>
    <a class="film__art" href="room.html?film=${f.id}" aria-label="${esc(f.title)} — продолжить">
      <img src="${POSTER(f.id)}" alt="Постер «${esc(f.title)}»" loading="lazy">
      <span class="film__rate">${icon("star", 11)}${f.rating.toFixed(1)}</span>
      <span class="film__progress"><i style="width:${item.progress}%"></i></span>
    </a>
    <div>
      <a class="film__title" href="room.html?film=${f.id}">${esc(f.title)}</a>
      <div class="film__meta"><span>${esc(item.when)}</span><i></i><span>${item.progress}%</span></div>
    </div>
  </article>`;
}

function renderLibrary() {
  const host = $("#libGrid");
  const empty = $("#libEmpty");
  if (!host) return;
  const data = LIBRARY[activeTab] || [];

  if (activeTab === "history") {
    host.innerHTML = data.map(historyCard).join("");
  } else if (activeTab === "liked" || activeTab === "favorite") {
    host.innerHTML = data.map((id) => filmCard(filmById(id), { flag: activeTab === "liked" ? "♥" : "★", flagClass: "film__flag--status" })).join("");
  } else {
    const flag = STATUS_FLAG[activeTab];
    host.innerHTML = data.map((id) => filmCard(filmById(id), { flag: flag.text, flagClass: flag.cls })).join("");
  }

  host.classList.toggle("is-hidden", data.length === 0);
  empty?.classList.toggle("is-hidden", data.length !== 0);
}

function initTabs() {
  const host = $("#libTabs");
  if (!host) return;
  host.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]");
    if (!b) return;
    activeTab = b.dataset.tab;
    renderTabs();
    renderLibrary();
  });
}

function initEdit() {
  const hero = $("#profileHero");
  const btn = $("#editBtn");
  const save = $("#saveProfile");
  const cancel = $("#cancelEdit");
  if (!hero || !btn) return;

  const toggle = (on) => {
    hero.classList.toggle("is-editing", on);
    btn.textContent = on ? "Режим редактирования" : "Редактировать профиль";
    btn.disabled = on;
    if (on) {
      setTimeout(() => {
        $("#editNick")?.focus();
        $("#profileEdit").scrollIntoView({ behavior: "smooth", block: "center" });
      }, 120);
    }
  };

  btn.addEventListener("click", () => toggle(true));
  cancel?.addEventListener("click", () => toggle(false));

  save?.addEventListener("click", () => {
    const nick = ($("#editNick").value || "").trim();
    if (nick.length < 3) {
      toast("Ник короче трёх символов", "err");
      return;
    }
    $$("[data-nick]").forEach((el) => (el.textContent = nick));
    $$("[data-title]").forEach((el) => (el.textContent = $("#editTitle").value));
    toggle(false);
    toast("Профиль обновлён");
  });

  $(".profile-edit .upload")?.addEventListener("click", () => {
    toast("В прототипе загрузка аватарки не подключена");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderAch();
  renderTabs();
  renderLibrary();
  initTabs();
  initEdit();

  $$("[data-guest-only]").forEach((el) => {
    if (!document.body.classList.contains("is-guest")) el.style.display = "none";
  });
});
