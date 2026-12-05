import { reactive, watch } from 'vue';
import { FILMS, PALETTE } from './data.js';

export const filmById = (id) => FILMS.find(film => film.id === id);
const normalizeFilmQuery = value => value.trim().toLowerCase().replace(/ё/g, 'е');
export const matchesFilm = (film, query) => {
  const term = normalizeFilmQuery(query);
  return !term || [film.title, film.orig, film.genres.join(' ')].some(value => normalizeFilmQuery(value).includes(term));
};
export const paletteOf = (id) => PALETTE[id] || ['#1F2833', '#0B0C10'];
export const params = new URLSearchParams(location.search);

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be disabled. */ }
}
let initialGuest = false;
try { initialGuest = localStorage.getItem('mtg:mode') === 'guest'; } catch { /* Optional storage. */ }
export const session = reactive({ guest: initialGuest });
watch(() => session.guest, guest => {
  try { localStorage.setItem('mtg:mode', guest ? 'guest' : 'user'); } catch { /* Optional storage. */ }
}, { flush: 'sync' });
export const profile = reactive({ nick: 'nika.frames', title: 'Полуночный зритель', avatar: 'nika', name: 'Ника Соколова', city: 'Москва', bio: 'Смотрю всё, что снято после полуночи. Люблю длинные планы, плохие решения героев и титры до конца.', ...load('mtg:profile', {}) });
watch(profile, value => save('mtg:profile', value), { flush: 'sync' });
export const watchlist = reactive(load('mtg:watchlist', {}));
watch(watchlist, value => save('mtg:watchlist', value), { flush: 'sync' });
export const notices = reactive([]);
let noticeId = 0;
export function toast(text, kind = 'ok') {
  const id = ++noticeId;
  notices.push({ id, text, kind });
  setTimeout(() => {
    const index = notices.findIndex(notice => notice.id === id);
    if (index >= 0) notices.splice(index, 1);
  }, 3200);
}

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

export function icon(name, size = 18, cls = "") {
  const p = ICON_PATHS[name] || "";
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
