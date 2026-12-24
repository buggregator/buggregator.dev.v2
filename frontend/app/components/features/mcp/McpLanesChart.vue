<script setup lang="ts">
import { CAPTURED, EVIDENCE, GAP_MS, GAVE_UP, LOG, type EvidenceId } from '~/data/mcp-demo'

// The payment on two lanes: how long checkout waited, how long payments
// worked, and the gap between «gave up» and «captured».
const props = defineProps<{ hasEvents: boolean, evidence: EvidenceId, isNarrow?: boolean }>()

const END_MS = 6500
const gaveUpAt = LOG[GAVE_UP]!.ms
const capturedAt = LOG[CAPTURED]!.ms

// `isNarrow`: names above the lanes, fewer marks and seconds.
const size = props.isNarrow
  ? { width: 330, height: 196, left: 0, checkout: 48, payments: 120, nameY: -20, marks: 2, tick: 2 }
  : { width: 600, height: 176, left: 84, checkout: 44, payments: 104, nameY: 5, marks: 3, tick: 1 }

const x = (ms: number) => size.left + ms / END_MS * (size.width - size.left - 6)
const lanes = [
  { name: 'checkout', y: size.checkout, from: 12, to: gaveUpAt, fill: 'var(--blue-900)', end: 'var(--err)', text: 'gave up at 5.05 s' },
  { name: 'payments', y: size.payments, from: 58, to: capturedAt, fill: 'var(--ok-line)', end: 'var(--ok)', text: 'captured at 6.26 s' },
]
const marks = LOG.slice(0, size.marks).map(line => ({
  d: `M${x(line.ms)} ${(line.service === 'checkout' ? size.checkout : size.payments) - 6}l6 6l-6 6l-6-6z`,
  fill: line.level === 'warn' ? 'var(--warn)' : 'var(--text-2)',
}))
const ticks = Array.from({ length: Math.floor(6 / size.tick) + 1 }, (_, i) => i * size.tick)
const isGap = computed(() => props.evidence === 'gap')
</script>

<template>
  <svg :viewBox="`0 0 ${size.width} ${size.height}`" class="lanes" aria-hidden="true">
    <text v-for="lane in lanes" :key="lane.name" class="lanes__name" x="0" :y="lane.y + size.nameY">{{ lane.name }}</text>

    <template v-if="hasEvents">
      <rect
        :x="x(gaveUpAt)" :y="size.checkout - 24" :width="x(capturedAt) - x(gaveUpAt)" :height="size.payments - size.checkout + 48"
        rx="5" stroke="var(--accent)" :style="{ fill: isGap ? 'var(--accent)' : 'var(--accent-soft)' }"
      />
      <rect v-for="lane in lanes" :key="lane.name" :x="x(lane.from)" :y="lane.y - 11" :width="x(lane.to) - x(lane.from)" height="22" rx="4" :fill="lane.fill" />
      <text v-for="lane in lanes" :key="lane.name" class="lanes__end" :x="x(gaveUpAt) - 9" :y="lane.y + 5" text-anchor="end">{{ lane.text }}</text>
      <text
        class="lanes__name" :x="x((gaveUpAt + capturedAt) / 2)" :y="(size.checkout + size.payments) / 2 + 5"
        text-anchor="middle" :style="{ fill: isGap ? 'var(--on-accent)' : 'var(--accent-text)' }"
      >{{ (GAP_MS / 1000).toFixed(1) }} s</text>
      <path v-for="lane in lanes" :key="lane.name" :d="`M${x(lane.to) - 1} ${lane.y - 11}v22`" :stroke="lane.end" stroke-width="4" />
      <path v-for="(mark, i) in marks" :key="i" :d="mark.d" :fill="mark.fill" stroke="var(--surface)" stroke-width="2" />
      <path v-if="evidence === 'mail'" :d="`M${x(LOG[EVIDENCE.mail.marks[0]!]!.ms)} ${size.checkout - 24}v-6`" stroke="var(--accent)" stroke-width="2" />
    </template>
    <template v-else>
      <rect
        v-for="lane in lanes" :key="lane.name" :x="size.left" :y="lane.y - 11" :width="size.width - size.left - 6"
        height="22" rx="4" fill="none" stroke="var(--line-strong)" stroke-dasharray="4 4"
      />
    </template>

    <text
      v-for="tick in ticks" :key="tick" class="lanes__axis" :x="x(tick * 1000)" :y="size.height - 6"
      :text-anchor="tick ? 'middle' : 'start'"
    >{{ tick }} s</text>
  </svg>
</template>

<style scoped>
.lanes {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.lanes text {
  font-family: "DM Sans", sans-serif;
  font-size: 13px;
  fill: var(--mcp-muted);
}

.lanes .lanes__name {
  font-weight: 600;
  fill: var(--text);
}

.lanes .lanes__end {
  fill: var(--text);
}

.lanes .lanes__axis {
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
}
</style>
