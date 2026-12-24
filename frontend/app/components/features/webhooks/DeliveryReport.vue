<script setup lang="ts">
import CodeWords from '~/components/ui/CodeWords.vue'
import ServerLog from '~/components/features/webhooks/ServerLog.vue'
import TryLine from '~/components/features/webhooks/TryLine.vue'
import { DELIVERED_LOG, NOT_FOR_CHAT_TEXT, PLAYING_TEXT, RECEIVER_STATES, type ReceiverState } from '~/data/webhooks-demo'
import { logAt, type Try } from '~/shared/lib/webhooks/delivery'

// Under the board: what became of the error at n8n, its tries and the log.
const props = defineProps<{
  receiver: ReceiverState
  tries: Try[]
  second: number
  isOver: boolean
  // An event that goes to other webhooks, and to how many.
  isForChat: boolean
  takenCount: number
}>()

const state = computed(() => RECEIVER_STATES[props.receiver])
const result = computed(() => (props.isForChat
  ? { title: state.value.title, text: state.value.text }
  : { title: `${props.takenCount === 2 ? 'Two webhooks take it' : 'One webhook takes it'}, the chat stays quiet`, text: NOT_FOR_CHAT_TEXT }))
const shown = computed(() => {
  if (props.isOver || !props.isForChat) return result.value
  const count = props.tries.filter(t => t.start <= props.second).length
  return { title: `Try ${Math.max(1, count)} of 3`, text: PLAYING_TEXT }
})

const finalLog = computed(() => (props.isForChat ? logAt(props.tries, Infinity) : []))
const log = computed(() => (props.isForChat ? logAt(props.tries, props.second) : []))
const emptyLog = computed(() => (props.isForChat ? state.value.emptyLog : undefined) ?? DELIVERED_LOG)
</script>

<template>
  <div class="report">
    <!-- The hidden copy keeps the height of the end while the clock runs. -->
    <div class="report__text report__stack">
      <div aria-hidden="true"><p class="report__title">{{ result.title }}</p><p><CodeWords :text="result.text" /></p></div>
      <div><h2 class="report__title" aria-live="polite">{{ shown.title }}</h2><p><CodeWords :text="shown.text" /></p></div>
    </div>
    <div class="report__tries">
      <TryLine :tries="isForChat ? tries : []" :ticks="isForChat ? state.ticks : RECEIVER_STATES.running.ticks" :second="isForChat ? second : 0" />
    </div>
    <div class="report__log report__stack" role="group" aria-label="Log of Buggregator">
      <ServerLog aria-hidden="true" :lines="finalLog" :empty-text="emptyLog" />
      <ServerLog :lines="log" :empty-text="isOver ? emptyLog : '…'" />
    </div>
  </div>
</template>

<style scoped>
.report {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  border-top: 1px solid theme('colors.landing-border');
}

.report > div {
  min-width: 0;
  padding: 16px 20px;
}

.report__stack {
  display: grid;
}

.report__stack > * {
  grid-area: 1 / 1;
}

.report__stack > :first-child {
  visibility: hidden;
}

.report__text {
  font-size: 14px;
  line-height: 1.55;
  color: theme('colors.on-dark.secondary');
}

.report__title {
  margin-bottom: 4px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--text);
}

.report__tries {
  border-left: 1px solid theme('colors.landing-border');
}

.report > .report__log {
  grid-column: 1 / -1;
  min-height: 86px;
  padding: 12px 20px;
  border-top: 1px solid theme('colors.landing-border');
}

@media (max-width: 999px) {
  .report {
    grid-template-columns: minmax(0, 1fr);
  }

  .report__tries {
    border-top: 1px solid theme('colors.landing-border');
    border-left: 0;
  }
}

@media (max-width: 767px) {
  .report > div,
  .report > .report__log {
    padding: 14px;
  }
}
</style>
