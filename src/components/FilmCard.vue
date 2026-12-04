<script setup>
import { computed } from 'vue';
import { POSTER } from '../data.js';
import { icon, paletteOf } from '../shared.js';
const props = defineProps({ film: { type: Object, required: true }, flag: String, flagClass: String, progress: Number, when: String });
const colors = computed(() => paletteOf(props.film.id));
const href = computed(() => `room.html?film=${props.film.id}`);
</script>

<template>
  <article class="film" :style="{ '--c1': colors[0], '--c2': colors[1] }" :data-id="film.id">
    <span class="film__glow" aria-hidden="true"></span>
    <a class="film__art" :href="href" :aria-label="`${film.title} — ${when ? 'продолжить' : 'открыть комнату'}`">
      <img :src="POSTER(film.id)" :alt="`Постер «${film.title}»`" loading="lazy" width="520" height="780">
      <span class="film__rate"><span class="icon-inline" v-html="icon('star', 11)"></span>{{ film.rating.toFixed(1) }}</span>
      <span v-if="flag" class="film__flag" :class="flagClass">{{ flag }}</span>
      <span v-if="progress !== undefined" class="film__progress"><i :style="{ width: `${progress}%` }"></i></span>
    </a>
    <div>
      <a class="film__title" :href="href">{{ film.title }}</a>
      <div class="film__meta"><span>{{ when || film.year }}</span><i></i><span>{{ when ? `${progress}%` : film.genres[0] }}</span></div>
    </div>
  </article>
</template>
