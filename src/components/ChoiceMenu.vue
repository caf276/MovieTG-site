<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';

const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  options: { type: Array, required: true },
  compact: Boolean,
});
const selected = defineModel({ type: [String, Number], required: true });
const caption = computed(() => props.options.find(({ value }) => value === selected.value)?.label ?? String(selected.value));
const root = ref(null);
const trigger = ref(null);
const menu = ref(null);
const open = ref(false);

function close(restoreFocus = false) {
  if (!open.value) return;
  open.value = false;
  if (restoreFocus) trigger.value?.focus({ preventScroll: true });
  menu.value?.hidePopover();
}

function focusItem(item) {
  if (!item) return;
  item.focus({ preventScroll: true });
  const list = menu.value;
  const top = item.offsetTop;
  if (top < list.scrollTop) list.scrollTop = top;
  else if (top + item.offsetHeight > list.scrollTop + list.clientHeight) {
    list.scrollTop = top + item.offsetHeight - list.clientHeight;
  }
}

function placeMenu(scroller) {
  const anchor = trigger.value.getBoundingClientRect();
  const list = menu.value;
  const viewport = document.documentElement;
  const edge = 8;
  const gap = 6;
  const heightLimit = 280;
  const clip = scroller?.contains(trigger.value) ? scroller.getBoundingClientRect() : null;
  if (anchor.bottom <= Math.max(0, clip?.top ?? 0) ||
      anchor.top >= Math.min(viewport.clientHeight, clip?.bottom ?? viewport.clientHeight)) {
    close();
    return;
  }
  const width = Math.min(Math.max(anchor.width, props.compact ? 130 : 0), viewport.clientWidth - edge * 2);
  const below = viewport.clientHeight - anchor.bottom - edge - gap;
  const above = anchor.top - edge - gap;
  list.style.left = `${Math.min(Math.max(edge, anchor.left), viewport.clientWidth - edge - width)}px`;
  list.style.width = `${width}px`;
  const desired = Math.min(heightLimit, list.scrollHeight + list.offsetHeight - list.clientHeight);
  const opensUp = desired > below && above > below;
  const height = Math.max(0, Math.min(heightLimit, opensUp ? above : below));
  list.style.maxHeight = `${height}px`;
  list.style.top = `${opensUp ? anchor.top - gap - list.getBoundingClientRect().height : anchor.bottom + gap}px`;
}

function show() {
  if (open.value) return;
  const list = menu.value;
  // A top-layer menu is not clipped by the scrollable filter sidebar or sheet.
  list.showPopover();
  open.value = true;
  placeMenu();
  if (!open.value) return;
  list.scrollTop = 0;
  focusItem(list.querySelector('[aria-checked="true"]') || list.querySelector('button'));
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
  focusItem(items[next]);
}

function onOutsidePointer(event) {
  if (open.value && !root.value?.contains(event.target)) close();
}

function onEscape(event) {
  if (!open.value) return;
  event.preventDefault();
  event.stopPropagation();
  close(true);
}

function onFocusOut(event) {
  if (open.value && !root.value?.contains(event.relatedTarget)) close();
}

function onOutsideScroll(event) {
  if (!open.value) return;
  const scroller = event.target instanceof Element ? event.target : null;
  if (scroller && !scroller.contains(trigger.value)) return;
  placeMenu(scroller);
}

function onResize() { close(); }

onMounted(() => {
  document.addEventListener('pointerdown', onOutsidePointer, true);
  window.addEventListener('scroll', onOutsideScroll, true);
  window.addEventListener('resize', onResize);
});
onUnmounted(() => {
  document.removeEventListener('pointerdown', onOutsidePointer, true);
  window.removeEventListener('scroll', onOutsideScroll, true);
  window.removeEventListener('resize', onResize);
});
</script>

<template>
  <div ref="root" class="choice-menu" :class="{ 'choice-menu--compact': compact }" @focusout="onFocusOut" @keydown.esc="onEscape">
    <button :id="id" ref="trigger" class="choice-menu__trigger" type="button"
      aria-haspopup="menu" :aria-expanded="open" :aria-controls="`${id}-options`"
      :aria-label="`${label}: ${caption}`" @click="open ? close(true) : show()"
      @keydown.down.prevent="show()" @keydown.up.prevent="show()">
      <span>{{ caption }}</span>
      <svg class="choice-menu__arrow" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M1.5 4 6 8l4.5-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
    <div :id="`${id}-options`" ref="menu" class="choice-menu__list" popover="manual" role="menu"
      :aria-label="label" @keydown="onMenuKeydown">
      <button v-for="option in options" :key="option.value" type="button" role="menuitemradio"
        :aria-checked="option.value === selected" tabindex="-1" @click="select(option.value)">
        {{ option.label }}
        <svg v-if="option.value === selected" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <path d="m3 8 3 3 7-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.choice-menu { min-width: 0; max-width: 100%; }

.choice-menu__trigger {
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

.choice-menu--compact .choice-menu__trigger { gap: 6px; padding-inline: 8px; }

.choice-menu__trigger:hover,
.choice-menu__trigger[aria-expanded="true"] { border-color: var(--text-mute); }

.choice-menu__arrow {
  display: block;
  color: var(--text-dim);
  transform-origin: center;
  transform: rotate(0deg);
  transition: transform 0.22s var(--ease-out);
}

.choice-menu__trigger[aria-expanded="true"] .choice-menu__arrow { transform: rotate(180deg); }

.choice-menu__list {
  position: fixed;
  inset: auto;
  margin: 0;
  padding: 4px;
  overflow: auto;
  overscroll-behavior: contain;
  border: 1px solid var(--line-2);
  border-radius: var(--r-sm);
  background: var(--ink-2);
  box-shadow: var(--shadow-pop);
}

.choice-menu__list button {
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

.choice-menu__list button svg { flex: 0 0 auto; }
.choice-menu__list button:focus-visible { outline-offset: -2px; }
.choice-menu__list button[aria-checked="true"] { color: var(--accent); }
.choice-menu__list button:hover, .choice-menu__list button:focus-visible { background: var(--ink-3); }
</style>
