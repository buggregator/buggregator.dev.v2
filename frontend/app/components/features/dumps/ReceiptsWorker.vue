<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import EventCard from './EventCard.vue'
import FileBar from './FileBar.vue'
import PauseButtons from './PauseButtons.vue'
import PhpText from './PhpText.vue'
import ScrollBox from './ScrollBox.vue'
import { DUMPS_ICONS } from './dumps-icons'
import { RECEIPTS, RECEIPTS_CODE, RECEIPT_LABELS } from '~/data/dumps-demo'
import type { Lock } from '~/shared/lib/dumps/hero'
import { RUN_START, isRunOver, receiptState } from '~/shared/lib/dumps/receipts'

// A worker that waits for a click before each receipt.
const run = ref(RUN_START)
const isOver = computed(() => isRunOver(run.value, RECEIPTS.length))
const lock = computed<Lock>(() => (run.value.isStopped ? 'stopped' : isOver.value ? 'continued' : 'paused'))
const next = computed(() => RECEIPTS[run.value.sent])
const outbox = computed(() => RECEIPTS.map((number, i) => ({ number, state: receiptState(run.value, i) })))

const buttons = ref<InstanceType<typeof PauseButtons> | null>(null)
const again = ref<HTMLButtonElement | null>(null)

// The end switches Continue and Stop off: the focus goes to the way back.
async function release(to: 'continued' | 'stopped') {
  run.value = to === 'stopped' ? { ...run.value, isStopped: true } : { ...run.value, sent: run.value.sent + 1 }
  if (!isOver.value) return
  await nextTick()
  again.value?.focus({ preventScroll: true })
}

async function restart() {
  run.value = RUN_START
  await nextTick()
  buttons.value?.focus()
}
</script>

<template>
  <div class="worker">
    <div class="worker__code">
      <FileBar folder="/app/bin/" file="receipts.php" />
      <ScrollBox class="worker__source" label="receipts.php"><PhpText :code="RECEIPTS_CODE" /></ScrollBox>
    </div>
    <EventCard class="worker__card" source="ray" kind="create_lock">
      <p class="worker__next" role="status">{{ next ? `Next receipt: ${next}` : 'The script is done' }}</p>
      <PauseButtons ref="buttons" :lock="lock" @release="release" />
      <button ref="again" type="button" class="worker__again" :class="{ 'worker__again--off': !isOver }" @click="restart">
        <FeatureIcon :svg="DUMPS_ICONS.undo" />Run it again
      </button>
    </EventCard>
    <div class="worker__outbox">
      <h3>Outbox</h3>
      <ol>
        <li v-for="{ number, state } in outbox" :key="number" :class="`worker__receipt--${state}`">
          <FeatureIcon v-if="state === 'sent'" name="check" /><b>{{ number }}</b><span>{{ RECEIPT_LABELS[state] }}</span>
        </li>
      </ol>
    </div>
  </div>
</template>

<style scoped>
.worker {
  display: grid;
  grid-template-columns: minmax(0, 1.32fr) minmax(0, 0.95fr) minmax(0, 0.7fr);
  gap: 16px;
}

.worker__code,
.worker__outbox {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--code-bg);
}

.worker__source {
  padding: 18px;
  font-size: 13px;
  line-height: 1.9;
}

.worker__card {
  padding: 18px;
  border-radius: 14px;
}

.worker__next {
  margin-bottom: 12px;
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--bg);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
}

.worker__again {
  --icon-size: 20px;

  display: inline-flex;
  gap: 8px;
  align-items: center;
  min-height: 44px;
  margin-top: 14px;
  padding: 0 20px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
}

/* Its place is kept: the card does not grow at the end. No transition: with
   reduced motion the site gives all a short one, and a button that is still
   hidden for a moment does not take the focus. */
.worker__again {
  transition-property: none;
}

.worker__again--off {
  visibility: hidden;
}

.worker__again:hover {
  background: theme('colors.landing-elevated');
}

.worker__again:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.worker__outbox {
  padding: 16px 18px;
  background: theme('colors.landing-surface');
}

.worker__outbox h3 {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.worker__outbox ol {
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}

.worker__outbox li {
  --icon-size: 17px;

  display: flex;
  gap: 9px;
  align-items: center;
  padding: 11px 0;
  border-top: 1px solid theme('colors.landing-border');
  font-size: 14.5px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.worker__outbox b {
  font-weight: 600;
  color: var(--text);
}

.worker__outbox li > span:last-child {
  margin-left: auto;
}

.worker__outbox .worker__receipt--sent { color: theme('colors.ok.DEFAULT'); }
.worker__outbox .worker__receipt--unsent { color: theme('colors.err.DEFAULT'); }

@media (max-width: 1199px) {
  .worker {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  }

  .worker__outbox {
    grid-column: 1 / -1;
  }
}

@media (max-width: 899px) {
  .worker {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .worker__source {
    padding: 14px;
    font-size: 12px;
  }
}
</style>
