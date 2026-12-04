/* ============================================================
   Комната: плеер, чат, участники, настройки
   ============================================================ */

let totalSec = 166 * 60;
let positionSec = 1 * 3600 + 24 * 60 + 38;
let playing = true;

const pad = (n) => String(n).padStart(2, "0");
const hhmmss = (s) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(Math.floor(s % 60))}`;
const hhmm = (s) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(Math.floor(s % 60))}`;

/* ---------- Чат ---------- */
function renderChat() {
  const host = $("#chatBody");
  if (!host) return;
  host.innerHTML = CHAT.map((m) => {
    if (m.type === "sys") {
      return `<div class="msgsys">${icon("check", 12)}<span>${esc(m.text)}</span></div>`;
    }
    const u = USERS[m.user];
    if (!u) return "";
    const me = m.user === "nika";
    return `<div class="msg ${me ? "msg--me" : ""}">
      <span class="avatar avatar--sm"><img src="assets/avatars/${u.avatar}.jpg" alt="" width="30" height="30"></span>
      <div class="msg__body">
        <div class="msg__top">
          <span class="msg__nick ${m.user === "nika" ? "msg__nick--host" : ""}">${esc(u.nick)}</span>
          <span class="msg__time">${esc(m.time)}</span>
        </div>
        <div class="msg__text">${esc(m.text)}</div>
      </div>
    </div>`;
  }).join("");
  host.scrollTop = host.scrollHeight;
  const initialScroll = host.scrollTop;
  // The local fonts can change line wrapping after the initial render.
  document.fonts.ready.then(() => {
    if (host.scrollTop >= initialScroll) host.scrollTop = host.scrollHeight;
  });
}

function initChat() {
  const form = $("#chatForm");
  const input = $("#chatInput");
  if (!form) return;
  const send = form.querySelector(".chat__send");
  const syncSend = () => {
    if (send) send.disabled = input.value.trim().length === 0;
  };
  syncSend();
  input.addEventListener("input", syncSend);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    const now = new Date();
    const el = document.createElement("div");
    el.className = "msg msg--me";
    el.innerHTML = `<span class="avatar avatar--sm"><img src="assets/avatars/nika.jpg" alt="" width="30" height="30"></span>
      <div class="msg__body">
        <div class="msg__top">
          <span class="msg__nick msg__nick--host">nika.frames</span>
          <span class="msg__time">${pad(now.getHours())}:${pad(now.getMinutes())}</span>
        </div>
        <div class="msg__text">${esc(text)}</div>
      </div>`;
    $("#chatBody").appendChild(el);
    $("#chatBody").scrollTop = $("#chatBody").scrollHeight;
    input.value = "";
    syncSend();
  });
}

/* ---------- Участники ---------- */
function initRoster() {
  const roster = $("#membersPanel");
  if (!roster) return;

  roster.open = !matchMedia("(max-width: 1000px)").matches;
  roster.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !roster.open) return;
    roster.open = false;
    $("summary", roster).focus({ preventScroll: true });
    event.stopPropagation();
  });
}

function renderMembers() {
  const host = $("#membersList");
  if (!host) return;
  host.innerHTML = ROOM_MEMBERS.map((m) => {
    const u = USERS[m.user];
    const me = m.user === "nika";
    const state = m.host ? "создатель · ведёт" : m.online ? (m.lag ? "не в синхроне" : "смотрит") : "вышел";
    return `<div class="member ${me ? "member--me" : ""}" data-member="${m.user}">
      <span class="member__ava">
        <span class="avatar avatar--sm"><img src="assets/avatars/${u.avatar}.jpg" alt="" width="30" height="30"></span>
        <span class="member__online ${m.online ? "" : "member__online--off"}"></span>
      </span>
      <div class="member__info">
        <div class="member__name">
          <span>${esc(u.nick)}${me ? " (вы)" : ""}</span>
          ${m.host ? `<span class="crown" title="Создатель комнаты">${icon("crown", 12)}</span>` : ""}
        </div>
        <div class="member__state">${state}</div>
      </div>
      <span class="member__time ${m.lag ? "member__time--lag" : ""}" data-time>${m.time}</span>
    </div>`;
  }).join("");
  $$("[data-member-count]").forEach((el) => {
    el.textContent = ROOM_MEMBERS.length;
  });
  const online = ROOM_MEMBERS.filter((m) => m.online);
  $("#roomOnlineCount").textContent = online.length;
  const owner = ROOM_MEMBERS.find((m) => m.host);
  if (owner) $("#roomHost").textContent = `Ведёт ${USERS[owner.user].nick}`;
  $("#roomFaces").innerHTML = online.slice(0, 4).map((m) =>
    `<span class="avatar avatar--xs"><img src="assets/avatars/${USERS[m.user].avatar}.jpg" alt="" width="24" height="24"></span>`
  ).join("");
}

function tickMembers() {
  ROOM_MEMBERS.forEach((m) => {
    if (!m.online) return;
    const delta = m.lag ? 0.35 : 1;
    const [h, mi, s] = m.time.split(":").map(Number);
    let total = h * 3600 + mi * 60 + s + delta;
    if (total > totalSec) total = totalSec;
    m.time = hhmmss(total);
  });
  $$("[data-member]").forEach((row) => {
    const m = ROOM_MEMBERS.find((x) => x.user === row.dataset.member);
    const cell = row.querySelector("[data-time]");
    if (m && cell) cell.textContent = m.time;
  });
}

/* ---------- Плеер ---------- */
function paintPlayer() {
  const pct = Math.min(100, (positionSec / totalSec) * 100);
  const fill = $("#scrubFill");
  const knob = $("#scrubKnob");
  if (fill) fill.style.width = pct + "%";
  if (knob) knob.style.left = pct + "%";
  const t = $("#playerTime");
  if (t) t.innerHTML = `${hhmmss(positionSec)} <span>/ ${hhmmss(totalSec)}</span>`;
  const scrub = $("#scrub");
  if (scrub) scrub.setAttribute("aria-valuenow", String(Math.round(positionSec / 60)));
}

function setPlaying(v) {
  playing = v;
  const glyph = v
    ? '<path d="M9 5v14M15 5v14"/>'
    : '<path d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor" stroke="none"/>';
  ["#playBtn", "#bigPlay"].forEach((sel) => {
    const b = $(sel);
    if (!b) return;
    b.innerHTML = `<svg width="${sel === "#bigPlay" ? 26 : 17}" height="${sel === "#bigPlay" ? 26 : 17}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${glyph}</svg>`;
    b.setAttribute("aria-label", v ? "Пауза" : "Смотреть");
  });
}

function initPlayer() {
  if (!$("#player")) return;
  paintPlayer();
  setPlaying(true);

  $("#playBtn")?.addEventListener("click", () => setPlaying(!playing));
  $("#bigPlay")?.addEventListener("click", () => setPlaying(!playing));

  const scrub = $("#scrub");
  scrub?.addEventListener("click", (e) => {
    const r = scrub.getBoundingClientRect();
    positionSec = Math.max(0, Math.min(totalSec, ((e.clientX - r.left) / r.width) * totalSec));
    paintPlayer();
  });
  scrub?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { positionSec = Math.min(totalSec, positionSec + 10); paintPlayer(); e.preventDefault(); }
    if (e.key === "ArrowLeft") { positionSec = Math.max(0, positionSec - 10); paintPlayer(); e.preventDefault(); }
  });

  let ticks = 0;
  setInterval(() => {
    if (!playing || document.hidden) return;
    positionSec = Math.min(totalSec, positionSec + 1);
    paintPlayer();
    if (++ticks % 2 === 0) tickMembers();
  }, 1000);
}

/* ---------- Настройки ---------- */
function initSettings() {
  const panel = $("#settingsPanel");
  const toggle = $("#settingsToggle");
  if (!panel || !toggle) return;

  const setOpen = (open) => {
    panel.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  };

  toggle.addEventListener("click", () => setOpen(!panel.classList.contains("is-open")));
  $("#roomAccess").addEventListener("click", () => {
    setOpen(true);
    toggle.focus({ preventScroll: true });
    panel.scrollIntoView({ block: "start" });
  });

  // Сегменты приватности
  $("#privacySeg")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-privacy]");
    if (!b) return;
    $$("[data-privacy]", $("#privacySeg")).forEach((x) => x.classList.toggle("is-on", x === b));
    $("#passWrap").classList.toggle("is-hidden", b.dataset.privacy !== "private");
    const isPrivate = b.dataset.privacy === "private";
    $("#roomAccess").innerHTML = isPrivate ? `${icon("lock", 15)} Приватная комната` : `${icon("unlock", 15)} Открытая комната`;
    toast(b.dataset.privacy === "private" ? "Комната скрыта из общего списка" : "Комната снова открыта для всех");
  });

  $("#controlSeg")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ctl]");
    if (!b) return;
    $$("[data-ctl]", $("#controlSeg")).forEach((x) => x.classList.toggle("is-on", x === b));
  });

  const copy = async () => {
    const val = $("#inviteLink")?.value || "";
    try {
      await navigator.clipboard.writeText("https://" + val);
      toast("Ссылка скопирована");
    } catch {
      toast("Ссылка: " + val);
    }
  };
  $("#copyLink")?.addEventListener("click", copy);
  $("#inviteBtn")?.addEventListener("click", () => {
    setOpen(true);
    copy();
  });

  $("#closeRoom")?.addEventListener("click", () => {
    toast("Комната закрыта. Участники получили уведомление");
  });
  $("#leaveBtn")?.addEventListener("click", () => {
    toast("Вы вышли из комнаты");
    setTimeout(() => (location.href = "index.html#rooms"), 600);
  });
}



/* ---------- Привязка к фильму из ссылки ---------- */
function initFilmParam() {
  const id = new URLSearchParams(location.search).get("film");
  if (!id) return;
  const f = filmById(id);
  if (!f) return;
  if (f.id !== "dune-2") positionSec = 0;
  totalSec = f.runtime * 60;
  $("#scrub").setAttribute("aria-valuemax", String(f.runtime));
  $("#roomFilmDuration").textContent = hhmmss(totalSec);
  $("#roomFilmMeta").textContent = `${f.year} · ${f.rating.toFixed(1)} · ${f.genres[0]}`;
  $("#roomTitle").textContent = f.title;
  $("#sideTitle").textContent = f.title;
  $("#playerArt").src = POSTER(f.id);
  $("#sideArt").src = POSTER(f.id);
  $("#playerArt").alt = `Кадр из фильма «${f.title}»`;
  $("#player").style.setProperty("--film-glow", paletteOf(f.id)[0] + "88");
  document.title = `Комната «${f.title}» — MovieTG`;
}

document.addEventListener("DOMContentLoaded", () => {
  initFilmParam();
  initRoster();
  renderMembers();
  renderChat();
  initChat();
  initPlayer();
  initSettings();
});
