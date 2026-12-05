<script setup>
import { computed } from 'vue';
import { USERS } from '../data.js';
import { filmById } from '../shared.js';
import SessionProgress from './SessionProgress.vue';

const props = defineProps({ room: { type: Object, required: true } });
const host = computed(() => USERS[props.room.host]);
</script>

<template>
  <a class="featured-session" href="room.html" :aria-label="`Войти в комнату «${room.title}»`">
    <span class="hero__session-title">{{ room.title }}</span>
    <span class="hero__session-host">
      <span class="avatar avatar--sm"><img :src="`assets/avatars/${host.avatar}.jpg`" alt="" width="30" height="30"></span>
      <span class="featured-session__identity">
        <span class="featured-session__name">{{ host.name || host.nick }}</span>
        <span class="featured-session__role">Ведущая сеанса</span>
      </span>
    </span>
    <span class="hero__session-progress"><SessionProgress :room="room" :runtime="filmById(room.film).runtime" /></span>
  </a>
</template>
