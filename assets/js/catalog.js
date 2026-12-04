/* ============================================================
   Каталог: фильтрация, сортировка, сброс
   ============================================================ */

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

const state = {
  genres: new Set(),
  countries: new Set(),
  minRating: 0,
  yearFrom: 0,
  yearTo: 0,
  sort: "pop",
  q: "",
};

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

function renderChips() {
  $("#genreChips").innerHTML = ALL_GENRES.map(
    (g) => `<button class="chip ${state.genres.has(g) ? "is-on" : ""}" data-genre="${esc(g)}" type="button">${esc(g)}</button>`
  ).join("");

  const shown = $("#countryChips").dataset.all === "1" ? ALL_COUNTRIES : ALL_COUNTRIES.slice(0, 6);
  $("#countryChips").innerHTML = shown.map(
    (c) => `<button class="chip ${state.countries.has(c) ? "is-on" : ""}" data-country="${esc(c)}" type="button">${esc(c)}</button>`
  ).join("");
}

function renderActive() {
  const bits = [];
  state.genres.forEach((g) => bits.push({ label: g, kind: "genre", v: g }));
  state.countries.forEach((c) => bits.push({ label: c, kind: "country", v: c }));
  if (state.minRating > 0) bits.push({ label: `рейтинг от ${state.minRating.toFixed(1)}`, kind: "rating" });
  if (state.yearFrom) bits.push({ label: `с ${state.yearFrom}`, kind: "yearFrom" });
  if (state.yearTo) bits.push({ label: `по ${state.yearTo}`, kind: "yearTo" });
  if (state.q) bits.push({ label: `«${state.q}»`, kind: "q" });

  const host = $("#activeFilters");
  const bar = host.closest(".results__bar");
  if (bar) bar.style.display = bits.length ? "" : "none";
  host.innerHTML = bits.length
    ? bits.map((b) => `<button class="chip chip--removable is-on" data-clear="${b.kind}" data-value="${esc(b.v || "")}" type="button">${esc(b.label)}<span>${icon("x", 10)}</span></button>`).join("")
      + `<button class="filters__more" data-clear="all" type="button" style="margin-left:4px">Очистить всё</button>`
    : `<span class="mono">Фильтры не выбраны</span>`;

  const n = bits.length;
  $("#filtersBadge").textContent = n;
  $("#genresCount").textContent = state.genres.size ? `${state.genres.size} выбрано` : "";
}

function render() {
  const list = currentList();
  const grid = $("#catalogGrid");
  grid.innerHTML = list.map((f) => filmCard(f)).join("");
  $("#foundCount").textContent = list.length;
  $("#applyCount").textContent = list.length;
  $("#totalCount").textContent = FILMS.length;
  $("#catalogEmpty").classList.toggle("is-hidden", list.length > 0);
  grid.classList.toggle("is-hidden", list.length === 0);
  renderActive();
}

function reset() {
  state.genres.clear();
  state.countries.clear();
  state.minRating = 0;
  state.yearFrom = 0;
  state.yearTo = 0;
  state.q = "";
  state.sort = $("#sortSelect").value = "pop";
  $("#ratingRange").value = 0;
  $("#ratingRange").style.setProperty("--fill", "0%");
  $("#ratingLabel").textContent = "от 0.0";
  $("#yearFrom").value = "0";
  $("#yearTo").value = "0";
  renderChips();
  render();
}

function syncRange() {
  const r = $("#ratingRange");
  r.style.setProperty("--fill", `${(+r.value / +r.max) * 100}%`);
  $("#ratingLabel").textContent = `от ${(+r.value).toFixed(1)}`;
}

function initYears() {
  const opts = (withAnyAtEnd) => {
    let h = `<option value="0">${withAnyAtEnd === "from" ? "с любого" : "по любой"}</option>`;
    for (let y = MAX_YEAR; y >= MIN_YEAR; y--) h += `<option value="${y}">${y}</option>`;
    return h;
  };
  $("#yearFrom").innerHTML = opts("from");
  $("#yearTo").innerHTML = opts("to");
}

document.addEventListener("DOMContentLoaded", () => {
  initYears();
  renderChips();
  syncRange();

  const params = new URLSearchParams(location.search);
  if (params.get("q")) state.q = params.get("q");
  if (params.get("genre")) params.get("genre").split(",").forEach((g) => state.genres.add(g));
  if (params.get("country")) state.countries.add(params.get("country"));
  if (params.get("year")) {
    state.yearFrom = +params.get("year");
    state.yearTo = +params.get("year");
    $("#yearFrom").value = state.yearFrom;
    $("#yearTo").value = state.yearTo;
    renderChips();
  }
  if (state.q) {
    const bar = document.createElement("div");
    bar.className = "results__bar";
    bar.style.marginTop = "-4px";
    bar.innerHTML = `<span class="mono">Поисковый запрос из шапки</span>`;
    $(".results").prepend(bar);
  }

  render();

  $("#genreChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-genre]");
    if (!b) return;
    const g = b.dataset.genre;
    state.genres.has(g) ? state.genres.delete(g) : state.genres.add(g);
    b.classList.toggle("is-on");
    render();
  });

  $("#countryChips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-country]");
    if (!b) return;
    const c = b.dataset.country;
    state.countries.has(c) ? state.countries.delete(c) : state.countries.add(c);
    b.classList.toggle("is-on");
    render();
  });

  $("#countriesMore").addEventListener("click", (e) => {
    const host = $("#countryChips");
    const all = host.dataset.all === "1";
    host.dataset.all = all ? "0" : "1";
    e.target.textContent = all ? "Показать все страны" : "Свернуть";
    renderChips();
  });

  $("#ratingRange").addEventListener("input", (e) => {
    state.minRating = +e.target.value;
    syncRange();
    render();
  });

  $("#yearFrom").addEventListener("change", (e) => {
    state.yearFrom = +e.target.value;
    if (state.yearTo && state.yearFrom > state.yearTo) {
      state.yearTo = 0;
      $("#yearTo").value = 0;
    }
    render();
  });

  $("#yearTo").addEventListener("change", (e) => {
    state.yearTo = +e.target.value;
    if (state.yearFrom && state.yearTo && state.yearTo < state.yearFrom) {
      state.yearFrom = 0;
      $("#yearFrom").value = 0;
    }
    render();
  });

  $("#sortSelect").addEventListener("change", (e) => {
    state.sort = e.target.value;
    render();
  });

  $("#activeFilters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-clear]");
    if (!b) return;
    const kind = b.dataset.clear;
    if (kind === "all") return reset();
    if (kind === "genre") state.genres.delete(b.dataset.value);
    if (kind === "country") state.countries.delete(b.dataset.value);
    if (kind === "rating") { state.minRating = 0; $("#ratingRange").value = 0; syncRange(); }
    if (kind === "yearFrom") { state.yearFrom = 0; $("#yearFrom").value = 0; }
    if (kind === "yearTo") { state.yearTo = 0; $("#yearTo").value = 0; }
    if (kind === "q") state.q = "";
    renderChips();
    render();
  });

  $("#resetFilters").addEventListener("click", reset);
  $("#emptyReset").addEventListener("click", reset);

  // Мобильная шторка фильтров
  const sheet = $("#filters");
  const mobile = matchMedia("(max-width: 1080px)");
  const scrim = document.createElement("div");
  scrim.className = "scrim filter-scrim";
  sheet.before(scrim);
  const openSheet = () => {
    if (!mobile.matches) return;
    sheet.classList.add("is-open");
    scrim.classList.add("is-open");
    document.body.style.overflow = "hidden";
  };
  const closeSheet = () => {
    if (!sheet.classList.contains("is-open")) return;
    sheet.classList.remove("is-open");
    scrim.classList.remove("is-open");
    document.body.style.overflow = "";
  };
  mobile.addEventListener("change", (e) => {
    if (!e.matches) closeSheet();
  });
  $("#filtersOpen")?.addEventListener("click", openSheet);
  $("#filtersApply")?.addEventListener("click", closeSheet);
  scrim.addEventListener("click", closeSheet);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSheet();
  });
});
