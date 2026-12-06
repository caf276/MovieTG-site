<script setup>
import { POSTER, USERS } from '../data.js';
import { filmById, icon, paletteOf } from '../shared.js';
import SessionProgress from './SessionProgress.vue';

defineProps({ room: { type: Object, required: true } });
</script>

<template>
<article class="roomcard" :style="{ '--c1': paletteOf(room.film)[0] }">
  <a class="roomcard__art" :href="`film.html?film=${room.film}`" :aria-label="`О фильме «${filmById(room.film).title}»`"><img :src="POSTER(room.film)" :alt="`Постер «${filmById(room.film).title}»`" loading="lazy"></a>
  <div class="roomcard__body">
    <h3 class="roomcard__title"><span v-if="room.private" class="icon-inline" v-html="icon('lock', 14)"></span>{{ room.title }}</h3>
    <div class="roomcard__host"><span class="avatar avatar--xs"><img :src="`assets/avatars/${USERS[room.host].avatar}.jpg`" alt="" width="24" height="24"></span><b>{{ USERS[room.host].nick }}</b><span class="icon-inline" v-html="icon('crown', 11, 'crown')"></span></div>
    <div class="roomcard__facts"><span><span class="icon-inline" v-html="icon('users', 11)"></span> {{ room.members }} в комнате</span><span>{{ room.mood }}</span></div>
    <div class="roomcard__playback">
      <SessionProgress :room="room" :runtime="filmById(room.film).runtime" />
      <div class="roomcard__foot"><a class="btn btn--sm" :class="room.private ? 'btn--ghost' : 'btn--primary'" href="room.html">{{ room.private ? 'По приглашению' : 'Войти' }}</a></div>
    </div>
  </div>
</article>
</template>
