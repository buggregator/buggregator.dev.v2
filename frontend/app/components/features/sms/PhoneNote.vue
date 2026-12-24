<script setup lang="ts">
import { FULL_LINES, lockedText, PHONES, type NotificationState, type PhoneOs } from '~/shared/lib/sms/phone'
import type { SmsFacts } from '~/shared/lib/sms/sms-facts'
import { SMS_SENDER } from '~/data/sms-demo'

// One notification. The text is a single text node: the cut is measured on it.
const props = defineProps<{
  os: PhoneOs
  state: NotificationState
  text: string
  facts: SmsFacts
}>()

const hidden = computed(() => (props.state === 'locked' ? lockedText(props.os, props.facts) : null))
const lines = computed(() => (props.state === 'full' ? FULL_LINES : PHONES[props.os].shortLines))
const oneRun = computed(() => props.text.replace(/\n/g, ' '))
</script>

<template>
  <div class="note" :class="`note--${os}`">
    <span class="ph-avatar" aria-hidden="true">{{ SMS_SENDER[0] }}</span>
    <div class="note__main">
      <div class="note__head"><b>{{ SMS_SENDER }}</b><span class="note__time">now</span></div>
      <span v-if="hidden">{{ hidden }}</span>
      <div v-else class="ph-text note__text" :style="{ '--lines': lines }">{{ oneRun }}</div>
      <div v-if="os === 'android' && state === 'full'" class="note__actions">
        <span>Mark as read</span><span v-if="facts.code">Copy {{ facts.code.value }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.note {
  display: flex;
  gap: 11px;
  width: 100%;
  padding: 13px 14px;
  border-radius: 24px;
  background: var(--p-n);
  font-size: 15.5px;
  line-height: 1.32;
  color: var(--p-nt);
}

.note--android {
  font-size: 14.5px;
  line-height: 1.4;
}

.note__main {
  flex: 1;
  min-width: 0;
}

.note__head {
  display: flex;
  gap: 8px;
  align-items: baseline;
}

.note__head b {
  flex: 1;
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.note--android .note__head b {
  flex: 0 1 auto;
}

.note__time {
  font-size: 13px;
  color: var(--p-ns);
}

.note--android .note__text {
  color: var(--p-ns);
}

.note__actions {
  display: flex;
  gap: 18px;
  margin-top: 10px;
  font-size: 14px;
  font-weight: 600;
  color: var(--p-a);
}
</style>
