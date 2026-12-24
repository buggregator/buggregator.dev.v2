<script setup lang="ts">
import CodeWords from '~/components/ui/CodeWords.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { door, DOMAIN, GUEST_EMAIL, reason, type AllowList, type SignInProvider } from './access'
import CheckRow from './CheckRow.vue'
import TeamAvatar from './TeamAvatar.vue'
import { TEAM_ICONS } from './team-icons'
import { useMovingCards } from './useMovingCards'

// Five people at the door: change the provider and the list, they walk in or out.
const PROVIDERS: { value: SignInProvider, label: string }[] = [
  { value: 'google', label: 'Google' },
  { value: 'github', label: 'GitHub' },
  { value: 'keycloak', label: 'Keycloak' },
]

const provider = ref<SignInProvider>('google')
const hasDomain = ref(true)
const hasEmail = ref(true)
const list = computed<AllowList>(() => ({ domains: hasDomain.value ? [DOMAIN] : [], emails: hasEmail.value ? [GUEST_EMAIL] : [] }))
const state = computed(() => door(provider.value, list.value))
const rooms = computed(() => [
  { id: 'outside', title: 'Outside', people: state.value.outside, empty: 'Nobody. The door is open.' },
  { id: 'inside', title: 'Sees all events', people: state.value.inside, empty: 'Nobody gets in.' },
])

const box = ref<HTMLElement | null>(null)
useMovingCards(box, () => state.value)
</script>

<template>
  <div class="door">
    <div>
      <p class="door__label">People sign in with</p>
      <SegmentedButtons v-model="provider" class="door__providers" :options="PROVIDERS" label="Sign-in provider" />
      <fieldset>
        <legend class="door__label">You let in</legend>
        <CheckRow v-model="hasDomain" :title="DOMAIN" text="allowed_domains" is-code />
        <CheckRow v-model="hasEmail" :title="GUEST_EMAIL" text="allowed_emails" is-code />
      </fieldset>
      <p class="door__verdict" :class="{ 'is-open': state.isOpen }" aria-live="polite"><FeatureIcon :name="state.isOpen ? 'alert' : 'check'" /><CodeWords :text="state.verdict" /></p>
    </div>

    <div ref="box" class="door__rooms">
      <template v-for="room in rooms" :key="room.id">
        <div v-if="room.id === 'inside'" class="door__wall" :class="{ 'is-open': state.isOpen }" aria-hidden="true">
          <span><FeatureIcon :svg="TEAM_ICONS[state.isOpen ? 'door-enter' : 'lock']" /></span>
        </div>
        <section class="door__room" :class="`door__room--${room.id}`" :aria-labelledby="`door-${room.id}`">
          <h3 :id="`door-${room.id}`">{{ room.title }}<span>{{ room.people.length }}</span></h3>
          <ul v-if="room.people.length">
            <li v-for="person in room.people" :key="person.id" :data-card="person.id" :class="{ 'is-stranger': room.id === 'inside' && person.id === 'eve' }">
              <TeamAvatar :initials="person.initials" :color="person.color" />
              <div>{{ person.name }}<code>{{ person.email }}</code><small>{{ reason(person, provider, list) }}</small></div>
            </li>
          </ul>
          <p v-else>{{ room.empty }}</p>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
.door {
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
  gap: 36px;
  align-items: start;
}

.door > * {
  min-width: 0;
}

.door__label {
  margin-bottom: 8px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.door__providers {
  display: flex;
  margin-bottom: 22px;
}

.door__providers :deep(button) {
  flex: 1;
  padding: 0 6px;
}

.door fieldset {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.door__verdict {
  --icon-size: 20px;

  margin-top: 16px;
  font-size: 15px;
  line-height: 1.6;
}

.door__verdict .feature-icon {
  margin-right: 8px;
  vertical-align: -4px;
  color: theme('colors.ok.DEFAULT');
}

.door__verdict.is-open .feature-icon {
  color: theme('colors.warn.DEFAULT');
}

.door__rooms {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 34px minmax(0, 1fr);
  min-height: 470px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
}

.door__room {
  padding: 18px;
  background: var(--code-bg);
}

.door__room--inside {
  background: var(--info-bg);
}

.door__room h3 {
  display: flex;
  justify-content: space-between;
  margin-bottom: 14px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.door__room h3 span {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-2);
}

.door__room > p {
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.door__room ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.door__room li {
  --avatar-size: 36px;
  --avatar-text: 13px;

  display: grid;
  grid-template-columns: 36px minmax(0, 1fr);
  gap: 11px;
  margin-bottom: 8px;
  padding: 10px 12px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 11px;
  background: theme('colors.landing-surface');
  font-size: 14px;
  line-height: 1.4;
}

.door__room code {
  display: block;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

.door__room small {
  display: block;
  margin-top: 3px;
  font-size: 12.5px;
  color: theme('colors.on-dark.secondary');
}

.door__room--inside li {
  border-color: var(--info-line);
  background: var(--info-bg);
}

.door__room--inside small {
  color: var(--text-2);
}

.door__room li.is-stranger {
  border-color: var(--warn-line);
}

.door__room li.is-stranger small {
  color: var(--warn);
}

.door__wall {
  display: grid;
  place-items: center;
  background: repeating-linear-gradient(45deg, theme('colors.landing-border') 0 8px, theme('colors.landing-surface') 8px 16px);
}

.door__wall > span {
  --icon-size: 20px;

  z-index: 1;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: 0 -5px;
  border: 4px solid theme('colors.landing-deepest');
  border-radius: 50%;
  background: theme('colors.accent.strong');
}

.door__wall.is-open > span {
  background: var(--warn-line);
}

@media (max-width: 1199px) {
  .door {
    grid-template-columns: 290px minmax(0, 1fr);
    gap: 24px;
  }
}

@media (max-width: 999px) {
  .door {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .door__rooms {
    grid-template-columns: minmax(0, 1fr);
    min-height: 0;
  }

  .door__room {
    padding: 14px;
  }

  .door__wall {
    height: 26px;
  }

  .door__wall > span {
    margin: -9px 0;
  }
}
</style>
