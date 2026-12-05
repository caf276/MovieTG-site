<script setup>
import { ref } from 'vue'

defineProps({
  titleId: { type: String, required: true },
  title: { type: String, required: true },
  closeLabel: { type: String, required: true },
})
const dialog = ref(null)
const open = () => dialog.value.showModal()
const close = () => dialog.value.close()
defineExpose({ open, close })
</script>

<template>
  <dialog ref="dialog" class="room-picker" :aria-labelledby="titleId" @click.self="close" @keydown.esc.prevent.stop="close">
    <div class="room-picker__box">
      <header class="room-picker__head">
        <h2 :id="titleId">{{ title }}</h2>
        <button class="iconbtn" type="button" :aria-label="closeLabel" @click="close">×</button>
      </header>
      <slot />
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
.room-picker__box :deep(.room-picker__search-icon) { position: absolute; inset: 0 auto 0 12px; display: grid; place-items: center; pointer-events: none; color: var(--text-mute); }
:slotted(.room-picker__count) { color: var(--text-dim); font-size: var(--t-xs); margin-block: var(--sp-2); }
:slotted(.room-picker__results) { min-height: 0; overflow-y: auto; overscroll-behavior: contain; list-style: none; padding: 3px; margin: 0; }
:global(body:has(.room-picker[open])) { overflow: hidden; }
</style>
