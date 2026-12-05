<script setup>
import { computed, ref } from 'vue'
import { FILMS, POSTER } from '../data.js'
import { icon, matchesFilm } from '../shared.js'
import RoomPickerDialog from './RoomPickerDialog.vue'

const props = defineProps({ currentId: { type: String, required: true } })
const emit = defineEmits(['select'])
const dialog = ref(null)
const resultsList = ref(null)
const query = ref('')
const results = computed(() => FILMS.filter(film => matchesFilm(film, query.value)))

function open() {
  query.value = ''
  dialog.value.open()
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
  <RoomPickerDialog ref="dialog" title-id="roomPickerTitle" title="Сменить фильм" close-label="Закрыть выбор фильма">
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
  </RoomPickerDialog>
</template>

<style scoped>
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
</style>
