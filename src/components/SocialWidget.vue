<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { icon, session } from '../shared.js';
import { connections, invitationsFor, socialAccount, socialUser } from '../social.js';

const props = defineProps({ blocked: Boolean });
const emit = defineEmits(['login']);
const open = ref(false);
const root = ref(null);
const toggle = ref(null);
const closeButton = ref(null);
const people = computed(() => connections(socialAccount.value));
const requests = computed(() => people.value.incoming.length);
const invites = computed(() => invitationsFor(socialAccount.value).length);
const total = computed(() => session.guest ? 0 : requests.value + invites.value);
const friends = computed(() => people.value.friends.slice(0, 4).map(socialUser));

function close(restoreFocus = false) {
  open.value = false;
  if (restoreFocus) toggle.value?.focus({ preventScroll: true });
}

async function togglePanel() {
  if (open.value) return close(true);
  if (props.blocked) return;
  open.value = true;
  await nextTick();
  closeButton.value?.focus({ preventScroll: true });
}

function outside(event) {
  if (open.value && !root.value?.contains(event.target)) close();
}

function onFocusOut(event) {
  if (open.value && event.relatedTarget && !root.value?.contains(event.relatedTarget)) close();
}

function escape(event) {
  if (!open.value) return;
  event.preventDefault();
  event.stopPropagation();
  close(true);
}

function login() {
  close();
  emit('login', toggle.value);
}

watch(() => props.blocked, blocked => { if (blocked) close(); });
onMounted(() => document.addEventListener('pointerdown', outside, true));
onUnmounted(() => document.removeEventListener('pointerdown', outside, true));
</script>

<template>
  <div ref="root" class="social-widget" :inert="blocked" @focusout="onFocusOut" @keydown.esc="escape">
    <button ref="toggle" class="social-widget__trigger" type="button" aria-controls="socialWidget" :aria-expanded="open"
      :aria-label="total ? `События: ${total}` : 'События'" @click="togglePanel">
      <span class="social-widget__bell" aria-hidden="true" v-html="icon('bell', 20)"></span>
      <span>События</span>
      <span v-if="total" class="social-widget__badge" aria-hidden="true">{{ total }}</span>
    </button>

    <section v-show="open" class="social-widget__panel" id="socialWidget" aria-labelledby="socialWidgetTitle">
      <header class="social-widget__header">
        <div>
          <h2 id="socialWidgetTitle">Ваш круг</h2>
          <p>Друзья и совместные просмотры</p>
        </div>
        <button ref="closeButton" class="iconbtn" type="button" aria-label="Закрыть события" @click="close(true)" v-html="icon('x', 18)"></button>
      </header>
      <div v-if="session.guest" class="social-widget__guest">
        <p>Войдите, чтобы видеть заявки и приглашения друзей.</p>
        <button class="btn btn--primary btn--sm" type="button" @click="login">Войти</button>
      </div>
      <template v-else>
        <ul class="social-widget__events" role="list">
          <li>
            <a href="friends.html?section=requests">
              <span class="social-widget__symbol" v-html="icon('users', 18)" aria-hidden="true"></span>
              <span>Заявки в друзья</span><b v-if="requests">{{ requests }}</b>
              <span v-else class="social-widget__quiet">Нет новых</span>
            </a>
          </li>
          <li>
            <a href="friends.html?section=invites">
              <span class="social-widget__symbol" v-html="icon('film', 18)" aria-hidden="true"></span>
              <span>Приглашения в комнаты</span><b v-if="invites">{{ invites }}</b>
              <span v-else class="social-widget__quiet">Нет новых</span>
            </a>
          </li>
        </ul>
        <div class="social-widget__friends">
          <div class="social-widget__subhead"><h3>Друзья</h3><a href="friends.html">Все друзья</a></div>
          <ul v-if="friends.length" role="list">
            <li v-for="friend in friends" :key="friend.id">
              <a :href="`friends.html?user=${friend.id}`">
                <span class="avatar"><img :src="`assets/avatars/${friend.avatar}.jpg`" alt="" width="34" height="34"></span>
                <span>{{ friend.name }}</span>
              </a>
            </li>
          </ul>
          <a v-else href="friends.html?section=search">Найти людей</a>
        </div>
      </template>
    </section>
  </div>
</template>
