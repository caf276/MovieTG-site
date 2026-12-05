import { ref, shallowRef } from 'vue';
import { USERS } from './data.js';
import { filmById, profile, session } from './shared.js';

const STORE = 'mtg:social:v1';
const ACCOUNT = 'mtg:social:account';
export const accountIds = Object.keys(USERS);
export const isAccount = id => Object.hasOwn(USERS, id);
export function socialUser(id) {
  return id === 'nika' ? { ...USERS.nika, ...profile, id } : { ...USERS[id], id };
}

export const normalizeSocialQuery = value => value.trim().toLowerCase().replace(/^@/, '').replaceAll('ё', 'е');
export function matchesSocialUser(person, query) {
  const term = normalizeSocialQuery(query);
  return !term || [person.name, person.nick].some(text => normalizeSocialQuery(text).includes(term));
}

const seed = () => ({
  friends: [['nika', 'maks'], ['nika', 'polina']],
  requests: [['anya', 'nika'], ['nika', 'theo']],
  follows: [['vera', 'nika'], ['lena', 'nika'], ['nika', 'maks']],
  invites: [],
});
function readState() {
  try {
    const value = JSON.parse(localStorage.getItem(STORE));
    if (value && ['friends', 'requests', 'follows', 'invites'].every(key => Array.isArray(value[key]))) return value;
  } catch { /* Optional storage. */ }
  return seed();
}
const graph = shallowRef(readState());
window.addEventListener('storage', event => {
  if (event.key === STORE || event.key === null) graph.value = readState();
});

function initialAccount() {
  try {
    const stored = sessionStorage.getItem(ACCOUNT);
    if (isAccount(stored)) return stored;
  } catch { /* Optional storage. */ }
  return 'nika';
}
export const socialAccount = ref(initialAccount());
export function switchSocialAccount(id) {
  if (session.guest || !isAccount(id)) return;
  socialAccount.value = id;
  try { sessionStorage.setItem(ACCOUNT, id); } catch { /* Optional storage. */ }
}

const hasPair = (pairs, from, to) => pairs.some(([a, b]) => a === from && b === to);
const withoutPair = (pairs, from, to) => pairs.filter(([a, b]) => a !== from || b !== to);
const areFriends = (data, a, b) => hasPair(data.friends, a, b) || hasPair(data.friends, b, a);
function relation(data, from, to) {
  if (areFriends(data, from, to)) return 'friend';
  if (hasPair(data.requests, to, from)) return 'incoming';
  if (hasPair(data.requests, from, to)) return 'outgoing';
  return 'none';
}

export const friendship = (from, to) => relation(graph.value, from, to);
export const isFollowing = (from, to) => hasPair(graph.value.follows, from, to);
export function connections(id) {
  const others = accountIds.filter(other => other !== id);
  return {
    friends: others.filter(other => friendship(id, other) === 'friend'),
    incoming: others.filter(other => friendship(id, other) === 'incoming'),
    outgoing: others.filter(other => friendship(id, other) === 'outgoing'),
    followers: others.filter(other => isFollowing(other, id)),
    following: others.filter(other => isFollowing(id, other)),
  };
}

function update(change) {
  if (session.guest) return false;
  const data = structuredClone(graph.value);
  if (!change(data)) return false;
  try { localStorage.setItem(STORE, JSON.stringify(data)); } catch { /* Keep the current view usable. */ }
  graph.value = data;
  return true;
}

export function changeFriendship(to, action) {
  const from = socialAccount.value;
  if (!isAccount(to) || to === from) return false;
  return update(data => {
    const current = relation(data, from, to);
    if (action === 'request' && current === 'none') data.requests.push([from, to]);
    else if (action === 'cancel' && current === 'outgoing') data.requests = withoutPair(data.requests, from, to);
    else if ((action === 'accept' || action === 'decline') && current === 'incoming') {
      data.requests = withoutPair(data.requests, to, from);
      if (action === 'accept') data.friends.push([from, to]);
    } else if (action === 'remove' && current === 'friend') {
      data.friends = data.friends.filter(([a, b]) => !((a === from && b === to) || (a === to && b === from)));
    } else return false;
    return true;
  });
}

export function toggleFollowing(to) {
  const from = socialAccount.value;
  if (!isAccount(to) || to === from) return false;
  return update(data => {
    data.follows = hasPair(data.follows, from, to) ? withoutPair(data.follows, from, to) : [...data.follows, [from, to]];
    return true;
  });
}

export function roomTarget(filmId, roomId) {
  const film = filmById(filmId);
  if (!film) return { href: 'room.html', title: 'Ночь Дюны' };
  const query = new URLSearchParams({ film: film.id });
  if (/^[a-f0-9]{16}$/.test(roomId ?? '')) query.set('room', roomId);
  return { href: `room.html?${query}`, title: film.title };
}
export const invitationsFor = id => graph.value.invites.filter(invite => invite.to === id).toReversed();
const sameInvitation = (invite, from, to, href) => invite.from === from && invite.to === to && invite.href === href;
export const hasInvitation = (from, to, href) => graph.value.invites.some(invite => sameInvitation(invite, from, to, href));
export function sendInvitation(to, target) {
  const from = socialAccount.value;
  return update(data => {
    if (!areFriends(data, from, to) || data.invites.some(invite => sameInvitation(invite, from, to, target.href))) return false;
    data.invites.push({ from, to, ...target });
    return true;
  });
}
export function dismissInvitation({ from, href }) {
  return update(data => {
    data.invites = data.invites.filter(invite => !sameInvitation(invite, from, socialAccount.value, href));
    return true;
  });
}
