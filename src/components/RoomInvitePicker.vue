<script setup>
import { computed, ref } from 'vue'
import { icon } from '../shared.js'
import { connections, hasInvitation, matchesSocialUser, sendInvitation, socialAccount, socialUser } from '../social.js'
import RoomPickerDialog from './RoomPickerDialog.vue'

const props = defineProps({ target: { type: Object, required: true } })
const dialog = ref(null)
const search = ref(null)
const resultsList = ref(null)
const query = ref('')
const notice = ref('')
const friends = computed(() => connections(socialAccount.value).friends.map(socialUser))
const results = computed(() => friends.value.filter(person => matchesSocialUser(person, query.value)))
const sentTo = id => hasInvitation(socialAccount.value, id, props.target.href)

function open() {
  query.value = ''
  notice.value = ''
  dialog.value.open()
  resultsList.value.scrollTop = 0
}

function invite(person) {
  if (!sendInvitation(person.id, props.target)) return
  notice.value = `Приглашение отправлено: @${person.nick}`
  search.value?.focus({ preventScroll: true })
}

defineExpose({ open })
</script>

<template>
  <RoomPickerDialog ref="dialog" title-id="roomInviteTitle" title="Пригласить друзей" close-label="Закрыть приглашения">
    <div class="inputwrap">
      <span class="room-picker__search-icon" aria-hidden="true" v-html="icon('search', 18)"></span>
      <input ref="search" v-model="query" class="input input--icon" type="search" autofocus aria-label="Найти друга" placeholder="Имя или @ник" @input="resultsList.scrollTop = 0">
    </div>
    <p class="room-picker__count invite-picker__status" role="status">{{ notice }}</p>
    <p v-if="!friends.length" class="room-picker__count">Друзей пока нет. Их можно добавить в разделе «Друзья».</p>
    <p v-else-if="!results.length" class="room-picker__count">Никого не нашли. Попробуйте другое имя или ник.</p>
    <ul ref="resultsList" class="room-picker__results" role="list" aria-label="Друзья для приглашения">
      <li v-for="person in results" :key="person.id" class="invite-picker__person">
        <span class="avatar"><img :src="`assets/avatars/${person.avatar}.jpg`" alt="" width="40" height="40"></span>
        <span class="invite-picker__name"><strong>{{ person.name }}</strong><small>@{{ person.nick }}</small></span>
        <button class="btn btn--ghost btn--sm" type="button" :disabled="sentTo(person.id)" :aria-label="`${sentTo(person.id) ? 'Приглашение отправлено' : 'Пригласить'}: ${person.name}`" @click="invite(person)">
          {{ sentTo(person.id) ? 'Отправлено' : 'Пригласить' }}
        </button>
      </li>
    </ul>
  </RoomPickerDialog>
</template>

<style scoped>
.invite-picker__status:empty { margin-block: 0; }
.invite-picker__status:not(:empty) { color: var(--accent); }
.invite-picker__person { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto; align-items: center; gap: var(--sp-2); padding: var(--sp-2); border-top: 1px solid var(--line); }
.invite-picker__person .avatar { width: 40px; height: 40px; }
.invite-picker__name { display: grid; overflow-wrap: anywhere; }
.invite-picker__name small { color: var(--text-dim); font-size: var(--t-xs); }
.invite-picker__person .btn { min-height: var(--tap); }
@media (max-width: 420px) {
  .invite-picker__person { padding-inline: 0; }
  .invite-picker__person .btn { padding-inline: 8px; }
}
</style>
