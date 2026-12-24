<script setup lang="ts">
import RichLine from '~/components/features/page/RichLine.vue'
import { wirePath } from '~/shared/lib/webhooks/wire'
import { pairLine, shortId, type Sender } from './queue-story'
import { usePairWires } from './usePairWires'

// Requests on the left, the jobs they sent on the right: a request marks its
// jobs, a job marks its request. On a phone each request lists its jobs.
const props = defineProps<{ senders: Sender[] }>()

const chosen = ref(1)
// One job of a request that sent several.
const jobId = ref<string | null>(null)
const jobs = props.senders.flatMap((sender, i) => sender.jobs.map(job => ({ ...job, sender: i })))
const line = computed(() => pairLine(props.senders[chosen.value]!, jobId.value))

const box = ref<HTMLElement | null>(null)
const wires = usePairWires(box)
const linked = computed(() => wires.value.filter(wire => !props.senders[wire.sender]!.isConsole))

function choose(sender: number, id: string | null = null) {
  chosen.value = sender
  jobId.value = id
}
const isOn = (pair: { sender: number, id: string }) =>
  pair.sender === chosen.value && (jobId.value === null || jobId.value === pair.id)
</script>

<template>
  <div>
    <div ref="box" class="pairs">
      <svg class="pairs__wires" aria-hidden="true">
        <path v-for="wire in linked" :key="wire.id" :class="{ 'pairs__wire--on': isOn(wire) }" :d="wirePath(wire)" />
      </svg>
      <div class="pairs__column">
        <h3>Requests</h3>
        <button v-for="(sender, i) in senders" :key="sender.path" type="button" class="pairs__sender" :data-sender="i" :aria-pressed="chosen === i" @click="choose(i)">
          <b>{{ sender.title }}</b>
          <code>{{ sender.path }}</code>
          <span class="pairs__inside"><span v-for="job in sender.jobs" :key="job.id">{{ job.job }}</span></span>
        </button>
      </div>
      <div class="pairs__column pairs__column--jobs">
        <h3>Jobs</h3>
        <button v-for="job in jobs" :key="job.id" type="button" class="pairs__job" :data-job="job.id" :data-sent-by="job.sender" :aria-pressed="isOn(job)" @click="choose(job.sender, job.id)">
          <b>{{ job.job }}</b><code>{{ shortId(job.id) }}</code>
        </button>
      </div>
    </div>
    <p class="pairs__line" role="status"><RichLine :text="line" /></p>
  </div>
</template>

<style scoped>
.pairs {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 26%;
}

.pairs__wires {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.pairs__wires path {
  fill: none;
  stroke: var(--line-strong);
  stroke-width: 1.5;
}

.pairs__wires .pairs__wire--on {
  stroke: var(--accent);
  stroke-width: 2.5;
}

.pairs__column {
  display: flex;
  flex-direction: column;
  gap: 9px;
  justify-content: space-between;
}

.pairs h3 {
  font-size: 15px;
  font-weight: 500;
  line-height: 1.35;
  color: theme('colors.on-dark.secondary');
}

.pairs button {
  border: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
  text-align: left;
  transition: background-color 150ms ease, border-color 150ms ease;
}

.pairs button:hover {
  border-color: theme('colors.landing-border-hover');
  background: theme('colors.landing-elevated');
}

.pairs button[aria-pressed="true"] {
  background: var(--accent-soft);
  box-shadow: inset 3px 0 0 var(--accent);
}

.pairs button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.pairs b {
  display: block;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
}

.pairs code {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.6;
  overflow-wrap: anywhere;
  color: var(--text-3);
}

.pairs__sender {
  padding: 10px 16px;
  border-radius: 10px;
}

.pairs__job {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  padding: 8px 22px;
  border-radius: 24px;
}

.pairs__inside {
  display: none;
}

.pairs__line {
  min-height: 48px;
  margin-top: 22px;
  font-size: 15px;
  line-height: 1.6;
  overflow-wrap: anywhere;
  color: theme('colors.on-dark.secondary');
}

.pairs__line :deep(strong) {
  font-weight: 500;
}

.pairs__line :deep(code) {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
  color: var(--text-2);
}

@media (max-width: 767px) {
  .pairs {
    display: block;
  }

  .pairs__wires,
  .pairs__column--jobs {
    display: none;
  }

  .pairs__inside {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 8px 0 2px;
  }

  .pairs__inside span {
    padding: 0 10px;
    border-radius: 99px;
    background: var(--surface-2);
    font-family: "JetBrains Mono", monospace;
    font-size: 12px;
    line-height: 24px;
    color: var(--code-text);
  }
}
</style>
