<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { DemoMail } from '~/data/email-demo'

// The caught mails: a list, on a phone a row of cards to swipe.
defineProps<{ mails: DemoMail[] }>()
const selected = defineModel<string>({ required: true })

const PHONE = '(max-width: 767px)'

function pick(id: string, event: MouseEvent) {
  selected.value = id
  if (!window.matchMedia(PHONE).matches) return
  const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const card = event.currentTarget as HTMLElement
  card.scrollIntoView({ inline: 'center', block: 'nearest', behavior: isCalm ? 'auto' : 'smooth' })
}
</script>

<template>
  <div class="inbox" role="group" aria-label="Caught emails">
    <h2 class="inbox__title">Inbox of your app <span>{{ mails.length }} caught, 0 delivered</span></h2>
    <button
      v-for="mail in mails"
      :key="mail.id"
      type="button"
      class="inbox__mail"
      :aria-pressed="mail.id === selected"
      @click="pick(mail.id, $event)"
    >
      <FeatureIcon :name="mail.icon" class="inbox__icon" />
      <b>{{ mail.subject }}</b>
      <time>{{ mail.time }}</time>
      <small :class="{ 'inbox__warning': mail.warning }"><FeatureIcon v-if="mail.warning" name="alert" />{{ mail.note }}</small>
    </button>
  </div>
</template>

<style scoped>
.inbox {
  display: grid;
  gap: 4px;
}

.inbox__title {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 600;
}

.inbox__title span {
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

.inbox__mail {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) auto;
  gap: 2px 12px;
  align-items: center;
  width: 100%;
  min-height: 54px;
  padding: 7px 12px;
  border: 1px solid transparent;
  border-radius: 10px;
  text-align: left;
  transition: background-color 150ms ease;
}

.inbox__mail:hover {
  background: theme('colors.landing-surface');
}

.inbox__mail:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.inbox__icon {
  --icon-size: 18px;

  grid-row: 1 / 3;
  color: theme('colors.on-dark.secondary');
}

.inbox__mail b {
  overflow: hidden;
  font-size: 14.5px;
  font-weight: 500;
  line-height: 20px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.inbox__mail time {
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  color: theme('colors.on-dark.secondary');
}

.inbox__mail small {
  --icon-size: 14px;

  display: flex;
  grid-column: 2 / 4;
  gap: 6px;
  align-items: center;
  font-size: 13px;
  line-height: 18px;
  color: theme('colors.on-dark.secondary');
}

.inbox__mail[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
}

.inbox__mail[aria-pressed="true"] b {
  font-weight: 600;
}

.inbox__mail[aria-pressed="true"] .inbox__icon {
  color: theme('colors.accent.DEFAULT');
}

.inbox__mail[aria-pressed="true"] small,
.inbox__mail[aria-pressed="true"] time {
  color: #b8bec8;
}

.inbox__mail small.inbox__warning,
.inbox__mail[aria-pressed="true"] small.inbox__warning {
  color: theme('colors.warn.DEFAULT');
}

@media (max-width: 767px) {
  .inbox {
    display: flex;
    gap: 8px;
    margin: 0 -16px;
    padding: 4px 16px 6px;
    overflow-x: auto;
    scroll-snap-type: x proximity;
    scrollbar-width: none;
  }

  .inbox__title {
    display: none;
  }

  .inbox__mail {
    flex: 0 0 236px;
    border-color: theme('colors.landing-border');
    background: theme('colors.landing-surface');
    scroll-snap-align: center;
  }
}
</style>
