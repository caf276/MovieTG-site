<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { CHAT, POSTER, ROOM_MEMBERS, USERS } from '../data.js'
import { filmById, icon, paletteOf, toast } from '../shared.js'
import RoomFilmPicker from '../components/RoomFilmPicker.vue'
import RoomInvitePicker from '../components/RoomInvitePicker.vue'
import { roomTarget } from '../social.js'

const roomsHref = 'index.html#rooms'
const roomParams = new URLSearchParams(window.location.search)
const filmParam = roomParams.get('film')
const linkedFilm = filmParam ? filmById(filmParam) : undefined
const film = ref(linkedFilm || filmById('dune-2'))
const roomId = roomParams.get('room')
const createdRoom = Boolean(linkedFilm && /^[a-f0-9]{16}$/.test(roomId ?? ''))
const inviteLink = createdRoom ? new URL(`room.html?${new URLSearchParams({ film: film.value.id, room: roomId })}`, location.href).href : 'https://movietg.ru/r/nd-4821'
const initialTitle = linkedFilm ? film.value.title : 'Ночь Дюны'
const art = computed(() => POSTER(film.value.id))
const filmGlow = computed(() => `${paletteOf(film.value.id)[0]}88`)
const totalSec = computed(() => film.value.runtime * 60)
const pad = (n) => String(n).padStart(2, '0')
const hhmmss = (sec) => `${pad(Math.floor(sec / 3600))}:${pad(Math.floor((sec % 3600) / 60))}:${pad(Math.floor(sec % 60))}`
const secondsFromTime = (time) => time.split(':').reduce((seconds, part) => seconds * 60 + Number(part), 0)
const avatarFor = (user) => `assets/avatars/${USERS[user].avatar}.jpg`
const duration = computed(() => hhmmss(totalSec.value))

const playing = ref(!createdRoom)
const positionSec = ref(!createdRoom && film.value.id === 'dune-2' ? secondsFromTime('01:24:38') : 0)
const positionPct = computed(() => `${positionSec.value / totalSec.value * 100}%`)
const playLabel = computed(() => playing.value ? 'Пауза' : 'Смотреть')
const currentTime = computed(() => hhmmss(positionSec.value))

function seek(seconds) {
  positionSec.value = Math.max(0, Math.min(totalSec.value, seconds))
}

function seekByClick(event) {
  const { left, width } = event.currentTarget.getBoundingClientRect()
  if (width > 0) seek((event.clientX - left) / width * totalSec.value)
}

const members = ref(createdRoom ? [{ ...ROOM_MEMBERS[0], time: '00:00:00' }] : ROOM_MEMBERS.map((member) => ({ ...member })))
const online = computed(() => members.value.filter((member) => member.online))
const owner = computed(() => members.value.find((member) => member.host))
const rosterOpen = ref(false)
const rosterSummary = ref(null)
const rosterPanel = ref(null)

function dismissRoster(event) {
  if (!rosterPanel.value?.contains(event.target)) rosterOpen.value = false
}

function memberState(member) {
  if (member.host) return 'создатель · ведёт'
  if (!member.online) return 'вышел'
  return member.lag ? 'не в синхроне' : 'смотрит'
}

function closeRoster(event) {
  if (!rosterOpen.value) return
  rosterOpen.value = false
  rosterSummary.value?.focus({ preventScroll: true })
  event.stopPropagation()
}

let playbackTimer
let ticks = 0
function tickPlayer() {
  if (!playing.value || document.hidden) return
  seek(positionSec.value + 1)
  if (++ticks % 2 !== 0) return
  for (const member of members.value) {
    if (!member.online) continue
    const seconds = secondsFromTime(member.time) + (member.lag ? 0.35 : 1)
    member.time = hhmmss(Math.min(totalSec.value, seconds))
  }
}

const chatBody = ref(null)
const chatInput = ref('')
const messageDraft = computed(() => chatInput.value.trim())
const messages = ref(createdRoom ? [{ type: 'sys', text: 'Комната создана. Пригласите друзей, чтобы смотреть вместе.' }] : CHAT.filter((message) => message.type === 'sys' || USERS[message.user]))

function scrollChatToBottom() {
  const el = chatBody.value
  if (el) el.scrollTop = el.scrollHeight
}

async function sendMessage() {
  if (!messageDraft.value) return
  const now = new Date()
  messages.value.push({ user: 'nika', time: `${pad(now.getHours())}:${pad(now.getMinutes())}`, text: messageDraft.value })
  chatInput.value = ''
  await nextTick()
  scrollChatToBottom()
}

const filmPicker = ref(null)
const invitePicker = ref(null)

async function changeFilm(next) {
  if (next.id === film.value.id) return
  film.value = next
  playing.value = false
  seek(0)
  ticks = 0
  for (const member of members.value) {
    if (member.online) member.time = '00:00:00'
  }
  messages.value.push({ type: 'sys', text: `Фильм сменился: ${next.title}` })
  await nextTick()
  scrollChatToBottom()
}

const settingsOpen = ref(false)
const settingsPanel = ref(null)
const settingsToggle = ref(null)
const settingsName = ref(initialTitle)
const roomTitle = computed(() => settingsName.value.trim() || initialTitle)
const friendInviteTarget = computed(() => ({
  ...roomTarget(createdRoom || linkedFilm || film.value.id !== 'dune-2' ? film.value.id : null, createdRoom ? roomId : null),
  title: roomTitle.value,
}))
const roomPassword = ref('kino2026')
const privacy = ref('open')
const control = ref('host')
const slowMode = ref(false)
const hideSpoilers = ref(true)
let leaveTimer

async function openSettings() {
  settingsOpen.value = true
  await nextTick()
  settingsToggle.value?.focus({ preventScroll: true })
  settingsPanel.value?.scrollIntoView?.({ block: 'start' })
}

function setPrivacy(value) {
  privacy.value = value
  toast(value === 'private' ? 'Комната скрыта из общего списка' : 'Комната снова открыта для всех')
}

async function copyInvite() {
  try {
    await navigator.clipboard.writeText(inviteLink)
    toast('Ссылка скопирована')
  } catch {
    toast(`Ссылка: ${inviteLink}`)
  }
}

function invite() {
  settingsOpen.value = true
  void copyInvite()
}

function leaveRoom() {
  toast('Вы вышли из комнаты')
  if (leaveTimer === undefined) {
    leaveTimer = window.setTimeout(() => { window.location.href = roomsHref }, 600)
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', dismissRoster)
  if (linkedFilm) document.title = `Комната «${initialTitle}» — MovieTG`
  scrollChatToBottom()
  const el = chatBody.value
  const initialScroll = el.scrollTop
  // Local fonts can change line wrapping after the initial render.
  document.fonts?.ready.then(() => {
    if (chatBody.value === el && el.scrollTop >= initialScroll) scrollChatToBottom()
  })
  playbackTimer = window.setInterval(tickPlayer, 1000)
})

onUnmounted(() => {
  document.removeEventListener('pointerdown', dismissRoster)
  window.clearInterval(playbackTimer)
  window.clearTimeout(leaveTimer)
})
</script>

<template>
  <div class="wrap roompage">
    <div class="roomlayout">
      <div class="roomscreen">
        <header class="roomhead">
          <a class="roomhead__back" :href="createdRoom ? `film.html?film=${film.id}` : roomsHref" :aria-label="createdRoom ? 'О фильме' : 'Все комнаты'">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>
            <span class="roomhead__back-label">{{ createdRoom ? 'О фильме' : 'Все комнаты' }}</span>
          </a>
          <h1 class="roomhead__title" id="roomTitle">{{ roomTitle }}</h1>
          <div class="roomhead__sub">
            <span class="roomhead__host" id="roomHost">Ведёт {{ owner ? USERS[owner.user].nick : USERS.nika.nick }}</span>
            <button class="roomhead__access" id="roomAccess" type="button" aria-controls="settingsBody" @click="openSettings">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="9.5" rx="2.5"/><path v-if="privacy === 'private'" d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><path v-else d="M8 10.5V8a4 4 0 0 1 7.6-1.8"/></svg>
              {{ privacy === 'private' ? 'Приватная комната' : 'Открытая комната' }}
            </button>
          </div>
        </header>

        <div class="player" id="player" :style="{ '--film-glow': filmGlow }">
          <div class="player__stage">
            <img id="playerArt" :src="art" :alt="`Кадр из фильма «${film.title}»`" width="1600" height="900">
          </div>

          <div class="player__top">
            <span class="syncbadge" id="syncBadge">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg>
              {{ createdRoom ? 'Вы управляете просмотром' : 'синхронизировано с ведущим' }}
            </span>
          </div>

          <div class="player__center">
            <button class="player__bigplay" id="bigPlay" type="button" :aria-label="playLabel" @click="playing = !playing">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path v-if="playing" d="M9 5v14M15 5v14"/><path v-else d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor" stroke="none"/></svg>
            </button>
          </div>

          <div class="player__bottom">
            <div class="player__scrub" id="scrub" role="slider" aria-label="Позиция в фильме" aria-valuemin="0" :aria-valuemax="film.runtime" :aria-valuenow="Math.round(positionSec / 60)" tabindex="0" @click="seekByClick" @keydown.right.prevent="seek(positionSec + 10)" @keydown.left.prevent="seek(positionSec - 10)">
              <div class="player__scrubbar">
                <span class="player__buffer"></span>
                <span class="player__fill" id="scrubFill" :style="{ width: positionPct }"></span>
                <span class="player__knob" id="scrubKnob" :style="{ left: positionPct }"></span>
                <span class="player__mark" style="left:34%" title="polina"></span>
                <span class="player__mark" style="left:79%;background:var(--live)" title="danya отстаёт"></span>
              </div>
            </div>
            <div class="player__controls">
              <button class="player__cbtn" id="playBtn" type="button" :aria-label="playLabel" @click="playing = !playing">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path v-if="playing" d="M9 5v14M15 5v14"/><path v-else d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor" stroke="none"/></svg>
              </button>
              <button class="player__cbtn" type="button" aria-label="Звук">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5L11 19V5Z"/><path d="M15.2 8.8a4.5 4.5 0 0 1 0 6.4M18 6a8.5 8.5 0 0 1 0 12"/></svg>
              </button>
              <span class="player__time" id="playerTime">{{ currentTime }} <span>/ {{ duration }}</span></span>
              <div class="spacer"></div>
              <span class="mono" style="color:rgba(255,255,255,.45);letter-spacing:.1em">1080p</span>
              <button class="player__cbtn" type="button" aria-label="Настройки качества">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.1"/><path d="M12 3v2.2M12 18.8V21M4.2 7.5l1.9 1.1M17.9 15.4l1.9 1.1M4.2 16.5l1.9-1.1M17.9 8.6l1.9-1.1"/></svg>
              </button>
              <button class="player__cbtn" type="button" aria-label="На весь экран">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>
              </button>
            </div>
          </div>
        </div>

        <div class="roomdetails">
          <section class="panel" aria-labelledby="roomFilmTitle">
            <div class="panel__head">
              <h3 id="roomFilmTitle">Фильм комнаты</h3>
              <span class="mono" id="roomFilmDuration">{{ duration }}</span>
            </div>
            <div class="roomfilm">
              <a class="roomfilm__art" href="catalog.html" aria-label="Открыть в каталоге">
                <img id="sideArt" :src="art" alt="">
              </a>
              <div class="roomfilm__body">
                <span class="roomfilm__title" id="sideTitle">{{ film.title }}</span>
                <span class="roomfilm__meta" id="roomFilmMeta">{{ film.year }} · {{ film.rating.toFixed(1) }} · {{ film.genres[0] }}</span>
                <button class="roomfilm__link" type="button" aria-haspopup="dialog" @click="filmPicker.open()">
                  Сменить фильм
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>

      <aside class="roomside" aria-label="Управление комнатой и чат">
        <div class="roomactions" role="group" aria-label="Действия комнаты">
          <button class="btn btn--primary btn--sm" id="inviteBtn" type="button" @click="invite">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="17.5" cy="6" r="2.8"/><circle cx="6.5" cy="12" r="2.8"/><circle cx="17.5" cy="18" r="2.8"/><path d="M9 10.8l6-3.2M9 13.2l6 3.2"/></svg>
            Пригласить
          </button>
          <button class="btn btn--ghost btn--sm" data-login-only type="button" aria-haspopup="dialog" @click="invitePicker.open()">Пригласить друзей</button>
          <button class="btn btn--quiet btn--sm" id="leaveBtn" type="button" @click="leaveRoom">Выйти из комнаты</button>
        </div>

        <div class="roomconversation">
          <details class="roomroster" id="membersPanel" ref="rosterPanel" :open="rosterOpen" @keydown.esc="closeRoster">
            <summary class="roompeople" ref="rosterSummary" @click.prevent="rosterOpen = !rosterOpen">
              <span class="roompeople__label">Участники <span class="roompeople__count" data-member-count>{{ members.length }}</span></span>
              <span class="roompeople__faces" id="roomFaces" aria-hidden="true">
                <span v-for="member in online.slice(0, 4)" :key="member.user" class="avatar avatar--xs"><img :src="avatarFor(member.user)" alt="" width="24" height="24"></span>
              </span>
              <svg class="roompeople__chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 9.5 6 6 6-6"/></svg>
            </summary>
            <div class="panel__body" id="membersList" role="region" aria-label="Список участников" tabindex="0">
              <div v-for="member in members" :key="member.user" class="member" :class="{ 'member--me': member.user === 'nika' }" :data-member="member.user">
                <span class="member__ava">
                  <span class="avatar avatar--sm"><img :src="avatarFor(member.user)" alt="" width="30" height="30"></span>
                  <span class="member__online" :class="{ 'member__online--off': !member.online }"></span>
                </span>
                <div class="member__info">
                  <div class="member__name">
                    <span>{{ USERS[member.user].nick }}{{ member.user === 'nika' ? ' (вы)' : '' }}</span>
                    <span v-if="member.host" class="crown" title="Создатель комнаты" v-html="icon('crown', 12)"></span>
                  </div>
                  <div class="member__state">{{ memberState(member) }}</div>
                </div>
                <span class="member__time" :class="{ 'member__time--lag': member.lag }" data-time>{{ member.time }}</span>
              </div>
            </div>
          </details>

          <section class="chat" id="chatPanel" aria-labelledby="chatTitle">
            <div class="chat__head">
              <h3 id="chatTitle">Чат комнаты</h3>
              <span class="mono"><span id="roomOnlineCount">{{ online.length }}</span> онлайн</span>
            </div>
            <div class="chat__body" id="chatBody" ref="chatBody" aria-live="polite">
              <template v-for="(message, index) in messages" :key="index">
                <div v-if="message.type === 'sys'" class="msgsys">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg>
                  <span>{{ message.text }}</span>
                </div>
                <div v-else class="msg" :class="{ 'msg--me': message.user === 'nika' }">
                  <span class="avatar avatar--sm"><img :src="avatarFor(message.user)" alt="" width="30" height="30"></span>
                  <div class="msg__body">
                    <div class="msg__top">
                      <span class="msg__nick" :class="{ 'msg__nick--host': message.user === 'nika' }">{{ USERS[message.user].nick }}</span>
                      <span class="msg__time">{{ message.time }}</span>
                    </div>
                    <div class="msg__text">{{ message.text }}</div>
                  </div>
                </div>
              </template>
            </div>
            <form class="chat__form" id="chatForm" @submit.prevent="sendMessage">
              <input class="chat__input" id="chatInput" v-model="chatInput" type="text" placeholder="Написать в комнату…" autocomplete="off" aria-label="Сообщение">
              <button class="chat__send" type="submit" aria-label="Отправить сообщение" :disabled="!messageDraft">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 3.5 3.8 10.2l6.3 2.6 2.6 6.3L20.5 3.5Z"/></svg>
              </button>
            </form>
          </section>
        </div>

        <section class="settings" id="settingsPanel" ref="settingsPanel" :class="{ 'is-open': settingsOpen }">
          <button class="settings__toggle" id="settingsToggle" ref="settingsToggle" type="button" :aria-expanded="settingsOpen" aria-controls="settingsBody" @click="settingsOpen = !settingsOpen">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3.1"/><path d="M12 3v2.2M12 18.8V21M4.2 7.5l1.9 1.1M17.9 15.4l1.9 1.1M4.2 16.5l1.9-1.1M17.9 8.6l1.9-1.1"/></svg>
            <h3>Настройки комнаты</h3>
            <span class="settings__chev">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 9.5 6 6 6-6"/></svg>
            </span>
          </button>
          <div class="settings__body" id="settingsBody" :inert="!settingsOpen">
            <div class="settings__inner">
              <div class="settings__content">
                <div class="settings__field">
                  <span class="field__label">Название комнаты</span>
                  <input class="input" v-model="settingsName" aria-label="Название комнаты">
                </div>

                <div class="settings__field">
                  <span class="field__label">Приватность</span>
                  <div class="segmented" id="privacySeg">
                    <button class="segmented__btn" :class="{ 'is-on': privacy === 'open' }" data-privacy="open" type="button" @click="setPrivacy('open')">Открытая</button>
                    <button class="segmented__btn" :class="{ 'is-on': privacy === 'private' }" data-privacy="private" type="button" @click="setPrivacy('private')">Приватная</button>
                  </div>
                  <div id="passWrap" :class="{ 'is-hidden': privacy !== 'private' }" style="margin-top:8px">
                    <input class="input" v-model="roomPassword" aria-label="Пароль комнаты" placeholder="Пароль комнаты">
                  </div>
                </div>

                <div class="settings__field">
                  <span class="field__label">Кто управляет плеером</span>
                  <div class="segmented" id="controlSeg">
                    <button class="segmented__btn" :class="{ 'is-on': control === 'host' }" data-ctl="host" type="button" @click="control = 'host'">Только я</button>
                    <button class="segmented__btn" :class="{ 'is-on': control === 'all' }" data-ctl="all" type="button" @click="control = 'all'">Все</button>
                  </div>
                </div>

                <div class="settings__row">
                  <span>Медленный режим чата</span>
                  <label class="switch"><input v-model="slowMode" type="checkbox"><span class="sr-only">Медленный режим чата</span></label>
                </div>
                <div class="settings__row">
                  <span>Скрывать спойлеры</span>
                  <label class="switch"><input v-model="hideSpoilers" type="checkbox"><span class="sr-only">Скрывать спойлеры</span></label>
                </div>

                <div class="settings__field">
                  <span class="field__label">Ссылка-приглашение</span>
                  <div class="invite">
                    <input id="inviteLink" readonly :value="inviteLink" aria-label="Ссылка-приглашение">
                    <button class="iconbtn" id="copyLink" type="button" aria-label="Скопировать ссылку" style="width:36px;height:36px;flex:0 0 auto" @click="copyInvite">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3h-6A3.5 3.5 0 0 0 3 6.5v6A2.5 2.5 0 0 0 5.5 15"/></svg>
                    </button>
                  </div>
                </div>

                <button class="btn btn--danger btn--block btn--sm" id="closeRoom" type="button" @click="toast('Комната закрыта. Участники получили уведомление')">Закрыть комнату для всех</button>
              </div>
            </div>
          </div>
        </section>
      </aside>
    </div>

    <RoomFilmPicker ref="filmPicker" :current-id="film.id" @select="changeFilm" />
    <RoomInvitePicker ref="invitePicker" :target="friendInviteTarget" />
  </div>
</template>
