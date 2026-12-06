<script setup>
import { ref } from 'vue';
import { icon } from '../shared.js';

const props = defineProps({
  film: { type: Object, required: true },
  video: { type: String, required: true },
});
const watchUrl = `https://www.youtube.com/watch?v=${props.video}`;
const embedUrl = `https://www.youtube-nocookie.com/embed/${props.video}?autoplay=1&playsinline=1&cc_load_policy=1`;
const dialog = ref(null);
const launch = ref(null);
const playing = ref(false);

function open() {
  dialog.value.showModal();
  playing.value = true;
}

function onClose() {
  if (dialog.value.open) return;
  playing.value = false;
  launch.value.focus({ preventScroll: true });
}
</script>

<template>
  <button ref="launch" class="film-trailer__preview" type="button" aria-haspopup="dialog" @click="open">
    <span class="film-trailer__play icon-inline" v-html="icon('play', 23)"></span>
    Смотреть трейлер
  </button>
  <dialog ref="dialog" class="film-trailer" aria-labelledby="filmTrailerTitle"
    @close="onClose" @click.self="dialog.close()" @keydown.esc.prevent.stop="dialog.close()">
    <div class="film-trailer__screen">
      <header class="film-trailer__header">
        <h2 id="filmTrailerTitle">Трейлер: {{ film.title }}</h2>
        <button class="film-trailer__close" type="button" aria-label="Закрыть плеер" autofocus @click="dialog.close()"
          v-html="icon('x', 22)"></button>
      </header>
      <div v-if="playing" class="film-trailer__media">
        <img :src="`assets/trailers/${film.id}.webp`" alt="" width="768" height="432" decoding="async">
        <iframe :src="embedUrl" :title="`Трейлер: ${film.title}`"
          referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowfullscreen></iframe>
      </div>
      <a class="film-trailer__source" :href="watchUrl" target="_blank" rel="noopener noreferrer">
        Открыть на YouTube <span class="icon-inline" v-html="icon('link', 15)"></span>
      </a>
    </div>
  </dialog>
</template>

<style scoped>
.film-trailer__preview {
  position: absolute;
  z-index: 1;
  top: var(--trailer-y, 48%);
  left: var(--trailer-x, 58%);
  translate: -50% -50%;
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  min-height: 48px;
  padding: 3px var(--sp-4) 3px 4px;
  pointer-events: auto;
  border: 1px solid var(--line-3);
  border-radius: 999px;
  background: color-mix(in srgb, var(--ink-0) 88%, transparent);
  color: var(--text);
  font-size: var(--t-sm);
  font-weight: 700;
  white-space: nowrap;
}
.film-trailer__play {
  display: grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--text);
  color: var(--ink-0);
}
.film-trailer__preview:is(:hover, :focus-visible) .film-trailer__play { background: var(--accent); }
.film-trailer {
  position: fixed;
  inset: 0;
  width: min(1056px, calc(100% - 24px), max(280px, calc((100dvh - 144px) * 16 / 9)));
  max-width: none;
  max-height: calc(100dvh - 24px);
  margin: auto;
  padding: 0;
  overflow: auto;
  overscroll-behavior: contain;
  pointer-events: auto;
  border: 1px solid var(--line-2);
  border-radius: var(--r-lg);
  background: var(--ink-0);
  color: var(--text);
  box-shadow: var(--shadow-pop);
}
.film-trailer::backdrop {
  pointer-events: auto;
  background: color-mix(in srgb, var(--ink-0) 92%, transparent);
  backdrop-filter: blur(7px);
}
:global(body:has(.film-trailer[open])) { overflow: hidden; }
.film-trailer__screen { padding: clamp(8px, 1.4vw, 18px); }
.film-trailer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-2);
  margin-bottom: var(--sp-2);
}
.film-trailer__header h2 {
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: clamp(.85rem, 2.2vw, 1.15rem);
  text-wrap: initial;
}
.film-trailer__close {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--r-sm);
  color: var(--text-dim);
}
.film-trailer__close:hover { background: var(--ink-3); color: var(--text); }
.film-trailer__media {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  min-height: 200px;
  overflow: hidden;
  border-radius: var(--r-sm);
  background: var(--ink-2);
}
.film-trailer__media img,
.film-trailer__media iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}
.film-trailer__media img { object-fit: cover; }
.film-trailer__source {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  min-height: 44px;
  margin-top: var(--sp-1);
  color: var(--text-dim);
  font-size: var(--t-sm);
  text-decoration: underline;
  text-underline-offset: .22em;
}
.film-trailer__source:hover { color: var(--text); }
</style>
