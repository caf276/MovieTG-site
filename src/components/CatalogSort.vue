<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue';

const selected = defineModel({ type: String, required: true });
const options = {
  pop: 'По популярности',
  rating: 'По рейтингу',
  year: 'По дате выхода',
  title: 'По названию',
};
const root = ref(null);
const trigger = ref(null);
const menu = ref(null);
const open = ref(false);

function close(restoreFocus = false) {
  open.value = false;
  if (restoreFocus) trigger.value?.focus();
}

async function show() {
  open.value = true;
  await nextTick();
  menu.value?.querySelector('[aria-checked="true"]')?.focus();
}

function select(value) {
  selected.value = value;
  close(true);
}

function onMenuKeydown(event) {
  const { key } = event;
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return;
  event.preventDefault();
  const items = [...menu.value.querySelectorAll('button')];
  const current = items.indexOf(document.activeElement);
  const last = items.length - 1;
  const next = key === 'Home' ? 0 : key === 'End' ? last
    : (current + (key === 'ArrowDown' ? 1 : last)) % items.length;
  items[next].focus();
}

function onOutsidePointer(event) {
  if (open.value && !root.value?.contains(event.target)) close();
}

function onEscape(event) {
  if (!open.value) return;
  event.stopPropagation();
  close(true);
}

function onFocusOut(event) {
  if (open.value && !root.value?.contains(event.relatedTarget)) close();
}

onMounted(() => document.addEventListener('pointerdown', onOutsidePointer, true));
onUnmounted(() => document.removeEventListener('pointerdown', onOutsidePointer, true));
</script>

<template>
  <div ref="root" class="catalog-sort" @focusout="onFocusOut" @keydown.esc="onEscape">
    <button id="sortSelect" ref="trigger" class="catalog-sort__trigger" type="button"
      aria-haspopup="menu" :aria-expanded="open" aria-controls="sortOptions"
      :aria-label="`Сортировка: ${options[selected]}`" @click="open ? close(true) : show()"
      @keydown.down.prevent="show()" @keydown.up.prevent="show()">
      <span>{{ options[selected] }}</span>
      <svg class="catalog-sort__arrow" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M1.5 4 6 8l4.5-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
    <div v-show="open" id="sortOptions" ref="menu" class="catalog-sort__menu" role="menu"
      aria-label="Сортировка" @keydown="onMenuKeydown">
      <button v-for="(label, value) in options" :key="value" type="button" role="menuitemradio"
        :aria-checked="value === selected" tabindex="-1" @click="select(value)">
        {{ label }}
        <svg v-if="value === selected" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <path d="m3 8 3 3 7-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.catalog-sort {
  position: relative;
  width: 216px;
  max-width: 100%;
}

.catalog-sort__trigger {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 12px;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 48px;
  padding: 8px 14px;
  border: 1px solid var(--line-2);
  border-radius: var(--r-sm);
  background: rgba(255, 255, 255, 0.035);
  color: var(--text);
  font-size: var(--t-sm);
  text-align: left;
  cursor: pointer;
}

.catalog-sort__trigger:hover,
.catalog-sort__trigger[aria-expanded="true"] { border-color: var(--text-mute); }

.catalog-sort__arrow {
  display: block;
  color: var(--text-dim);
  transform-origin: center;
  transform: rotate(0deg);
  transition: transform 0.22s var(--ease-out);
}

.catalog-sort__trigger[aria-expanded="true"] .catalog-sort__arrow { transform: rotate(180deg); }

.catalog-sort__menu {
  position: absolute;
  inset: calc(100% + 6px) 0 auto;
  z-index: 3;
  padding: 4px;
  border: 1px solid var(--line-2);
  border-radius: var(--r-sm);
  background: var(--ink-2);
  box-shadow: var(--shadow-pop);
}

.catalog-sort__menu button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  min-height: 40px;
  padding: 8px 10px;
  border-radius: var(--r-xs);
  color: var(--text);
  font-size: var(--t-sm);
  text-align: left;
  cursor: pointer;
}

.catalog-sort__menu button[aria-checked="true"] { color: var(--accent); }
.catalog-sort__menu button:hover, .catalog-sort__menu button:focus-visible { background: var(--ink-3); }
</style>
