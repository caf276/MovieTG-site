<script setup>
import { computed } from 'vue';
const props = defineProps({ room: { type: Object, required: true }, runtime: { type: Number, required: true } });
const elapsed = computed(() => props.room.moment.split(':').reduce((seconds, chunk) => seconds * 60 + Number(chunk), 0));
const percentage = computed(() => Math.min(100, Math.round(elapsed.value / (props.runtime * 60) * 100)));
const total = computed(() => `${String(Math.floor(props.runtime / 60)).padStart(2, '0')}:${String(props.runtime % 60).padStart(2,'0')}:00`);
</script>

<template>
  <span class="session-progress">
    <span class="session-progress__times"><span>{{ room.moment }}</span><span>{{ total }}</span></span>
    <progress max="100" :value="percentage" aria-label="Позиция просмотра"></progress>
  </span>
</template>
