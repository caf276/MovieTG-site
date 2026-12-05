<script setup>
import { computed, ref } from 'vue'
import { FILMS, POSTER } from '../data.js'
import { icon, matchesFilm } from '../shared.js'

const props = defineProps({ currentId: { type: String, required: true } })
const emit = defineEmits(['select'])
const dialog = ref(null)
const resultsList = ref(null)
const query = ref('')
const results = computed(() => FILMS.filter(film => matchesFilm(film, query.value)))

function open() {
  query.value = ''
  dialog.value.showModal()
  resultsList.value.scrollTop = 0
}

function choose(film) {
  if (film.id === props.currentId) return
  emit('select', film)
  dialog.value.close()
}

defineExpose({ open })
</script>

<template>
  <dialog ref="dialog" class="room-picker" aria-labelledby="roomPickerTitle" @click.self="dialog.close()" @keydown.esc.prevent.stop="dialog.close()">
    <div class="room-picker__box">
      <header class="room-picker__head">
        <h2 id="roomPickerTitle">Сменить фильм</h2>
        <button class="iconbtn" type="button" aria-label="Закрыть выбор фильма" @click="dialog.close()">×</button>
      </header>
      <div class="inputwrap">
        <span class="room-picker__search-icon" aria-hidden="true" v-html="icon('search', 18)"></span>
        <input v-model="query" class="input input--icon" type="search" autofocus aria-label="Найти фильм в комнате" placeholder="Название, оригинал или жанр" @input="resultsList.scrollTop = 0">
      </div>
      <p class="room-picker__count" aria-live="polite">{{ results.length ? `Найдено: ${results.length}` : 'Ничего не нашлось. Попробуйте другое название или жанр.' }}</p>
      <ul ref="resultsList" class="room-picker__results" aria-label="Найденные фильмы">
        <li v-for="film in results" :key="film.id">
          <button class="room-picker__film" type="button" :disabled="film.id === currentId" @click="choose(film)">
            <img :src="POSTER(film.id)" alt="" width="40" height="60" loading="lazy">
            <span class="room-picker__copy">
              <strong>{{ film.title }}</strong>
              <span>{{ film.orig }} · {{ film.year }}</span>
            </span>
            <span v-if="film.id === currentId" class="room-picker__current">Сейчас в комнате</span>
            <span v-else class="room-picker__arrow" aria-hidden="true">→</span>
          </button>
        </li>
      </ul>
    </div>
  </dialog>
</template>

<style scoped>
.room-picker {
  position: fixed;
  inset: clamp(12px, 8dvh, 86px) 0 auto;
  width: min(660px, calc(100% - 24px));
  max-width: none;
  max-height: min(76dvh, 690px);
  margin: 0 auto;
  padding: 0;
  overflow: hidden;
  color: var(--text);
  background: var(--ink-2);
  border: 1px solid var(--line-2);
  border-radius: var(--r-lg);
  box-shadow: var(--shadow-pop);
}
.room-picker::backdrop { background: rgba(5, 6, 10, .72); backdrop-filter: blur(7px); }
.room-picker__box { display: flex; max-height: inherit; flex-direction: column; padding: clamp(12px, 3vw, 22px); }
.room-picker__head { display: flex; align-items: center; justify-content: space-between; gap: var(--sp-2); margin-bottom: var(--sp-2); }
.room-picker__head h2 { font-size: var(--t-h3); }
.room-picker__search-icon { position: absolute; inset: 0 auto 0 12px; display: grid; place-items: center; pointer-events: none; color: var(--text-mute); }
.room-picker__count { color: var(--text-dim); font-size: var(--t-xs); margin-block: var(--sp-2); }
.room-picker__results { min-height: 0; overflow-y: auto; overscroll-behavior: contain; list-style: none; padding: 3px; margin: 0; }
.room-picker__film {
  display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; align-items: center; gap: var(--sp-3);
  width: 100%; padding: var(--sp-2); text-align: left; color: var(--text);
  background: transparent; border: 0; border-top: 1px solid var(--line); cursor: pointer;
}
.room-picker__film:not(:disabled):hover { background: var(--ink-3); }
.room-picker__film:disabled { cursor: default; }
.room-picker__film img { object-fit: cover; border-radius: var(--r-xs); }
.room-picker__copy { display: grid; min-width: 0; overflow-wrap: anywhere; }
.room-picker__copy span, .room-picker__current { color: var(--text-dim); font-size: var(--t-xs); }
.room-picker__current { max-width: 10ch; text-align: right; }
.room-picker__arrow { color: var(--accent); }
:global(body:has(.room-picker[open])) { overflow: hidden; }
</style>
