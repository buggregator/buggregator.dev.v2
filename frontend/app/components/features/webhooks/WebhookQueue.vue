<script setup lang="ts">
import CodeWords from '~/components/ui/CodeWords.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import QueueGrid from '~/components/features/webhooks/QueueGrid.vue'
import { WEBHOOK_ICONS } from '~/components/features/webhooks/webhook-icons'
import { FLOODS, QUEUE_NOTE } from '~/data/webhooks-demo'
import { queueOf } from '~/shared/lib/webhooks/queue'

// Errors pour in while the chat is down: its queue fills, the archive gets all.
const MOST = 1500

const events = ref(MOST)
const count = useCountTo(() => events.value, 700)
const queue = computed(() => queueOf(count.value))
const spoken = computed(() => {
  const { working, waiting, dropped } = queueOf(events.value)
  return `Of ${number(events.value)} errors: ${working} in work, ${number(waiting)} waiting, ${number(dropped)} dropped`
})

const number = (n: number) => n.toLocaleString('en-US')
</script>

<template>
  <FeatureSection
    class="hook-queue"
    title="A dead address loses only its own events"
    lead="Every webhook has its own queue: 8 events in work, 1,024 waiting. What does not fit is dropped for that address only."
    split
  >
    <template #aside>
      <div class="hook-queue__floods" role="group" aria-label="Errors sent while the chat is down">
        <button v-for="flood in FLOODS" :key="flood.events" type="button" :aria-pressed="events === flood.events" @click="events = flood.events">{{ flood.label }}<span>{{ flood.note }}</span></button>
      </div>
      <p class="hook-queue__note"><CodeWords :text="QUEUE_NOTE" /></p>
    </template>

    <div>
      <p class="sr-only" aria-live="polite">{{ spoken }}</p>
      <div class="hook-queue__box">
        <p class="hook-queue__address"><FeatureIcon :svg="WEBHOOK_ICONS.chat" /><code>http://n8n:5678</code><span class="hook-queue__state hook-queue__state--down"><FeatureIcon name="times" />down</span></p>
        <QueueGrid :working="queue.working" :waiting="queue.waiting" />
        <dl class="hook-queue__counts">
          <div><dt><i class="hook-queue__key hook-queue__key--work" />in work, each up to 15 s</dt><dd>{{ queue.working }}</dd></div>
          <div><dt><i class="hook-queue__key" />waiting</dt><dd>{{ number(queue.waiting) }}</dd></div>
          <div class="hook-queue__lost"><dt>dropped</dt><dd>{{ number(queue.dropped) }}</dd></div>
        </dl>
      </div>
      <div class="hook-queue__box">
        <p class="hook-queue__address"><FeatureIcon :svg="WEBHOOK_ICONS.archive" /><code>http://archive.northwind.example</code><span class="hook-queue__state hook-queue__state--up"><FeatureIcon name="check" />up</span></p>
        <div class="hook-queue__bar"><div :style="{ width: `${(count / MOST) * 100}%` }" /></div>
        <dl class="hook-queue__counts">
          <div><dt>delivered</dt><dd>{{ number(count) }}</dd></div>
          <div><dt>dropped</dt><dd>0</dd></div>
        </dl>
      </div>
      <p class="hook-queue__note">In Buggregator itself you still have all of them. A stopped server sends nothing later: what waited in the queue is gone after a restart.</p>
    </div>
  </FeatureSection>
</template>

<style scoped>
.hook-queue {
  --split-columns: minmax(0, 4fr) minmax(0, 8fr);
}

.hook-queue__floods {
  display: grid;
  gap: 8px;
  margin: 24px 0;
}

.hook-queue__floods button {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  min-height: 48px;
  padding: 8px 16px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
  font-weight: 500;
  text-align: left;
}

.hook-queue__floods button:hover {
  border-color: theme('colors.landing-border-hover');
  background: theme('colors.landing-elevated');
}

.hook-queue__floods button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.hook-queue__floods button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
}

.hook-queue__floods span {
  font-size: 13px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

.hook-queue__floods [aria-pressed="true"] span {
  color: #bfdbfe;
}

.hook-queue__note {
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.hook-queue__box {
  margin-bottom: 14px;
  padding: 20px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.hook-queue__address {
  --icon-size: 20px;

  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 14px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
}

.hook-queue__address code {
  font-family: inherit;
  font-variant-ligatures: none;
}

.hook-queue__state {
  --icon-size: 14px;

  display: inline-flex;
  gap: 5px;
  align-items: center;
  margin-left: auto;
  padding: 2px 7px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 4px;
  font-size: 12px;
  line-height: 18px;
}

.hook-queue__state--down { color: theme('colors.err.DEFAULT'); }
.hook-queue__state--up { color: theme('colors.ok.DEFAULT'); }

.hook-queue__bar {
  height: 12px;
  overflow: hidden;
  border-radius: 6px;
  background: #252a34;
}

.hook-queue__bar div {
  height: 100%;
  background: theme('colors.ok.DEFAULT');
}

.hook-queue__counts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 28px;
  margin-top: 14px;
}

.hook-queue__counts dd {
  font-size: 22px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.hook-queue__counts dt {
  font-size: 13px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.hook-queue__counts > div {
  display: flex;
  flex-direction: column-reverse;
}

.hook-queue__lost dd {
  color: #fda4af;
}

.hook-queue__key {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 7px;
  border-radius: 2px;
  background: #60a5fa;
}

.hook-queue__key--work {
  background: theme('colors.warn.DEFAULT');
}
</style>
