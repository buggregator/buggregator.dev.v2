<script setup lang="ts">
import ArrivedSignal from './ArrivedSignal.vue'
import { ARRIVED, LOG_LINES, type Outcome } from './otlp-runs'
import { fixFor, portOf, type Address, type OtlpSetup } from './otlp-setup'

// The right side of the hero: what Buggregator has of the one request, or why
// it has nothing and the setting that helps.
const props = defineProps<{ setup: OtlpSetup, outcome: Outcome }>()
const emit = defineEmits<{ fix: [change: Partial<Address>] }>()

const run = computed(() => ARRIVED[props.setup.app])
const isArriving = computed(() => props.outcome === 'arrives')
const failure = computed(() => props.outcome === 'arrives' ? undefined : fixFor(props.outcome, portOf(props.setup)))
const told = computed(() => failure.value ? `Nothing arrived. ${failure.value.reason}` : `Arrived: 1 trace, ${LOG_LINES.length} logs, ${run.value.metrics} metrics.`)

// Every change slides in; the first picture stands still.
const changes = ref(0)
watch([() => props.setup.app, () => props.setup.protocol, () => props.setup.port, () => props.setup.isTls], () => { changes.value++ })
</script>

<template>
  <div class="arrivals">
    <h2>Buggregator<span>one request, order NW-20418</span></h2>
    <div :key="changes" class="arrivals__list" :class="{ 'arrivals__list--new': changes > 0 }">
      <div v-if="failure" class="arrivals__why">
        <p>{{ failure.reason }}</p>
        <button type="button" @click="emit('fix', failure.change)">{{ failure.label }}</button>
      </div>
      <ArrivedSignal feature="traces" title="Traces" link="About traces" :is-empty="!isArriving">
        <span class="is-failed">{{ run.trace }}</span> <span class="is-dim">{{ run.spans }} spans, {{ run.seconds }}</span>
        <i class="arrivals__bar" />
      </ArrivedSignal>
      <ArrivedSignal feature="logs" title="Logs" link="About logs" :is-empty="!isArriving">
        <span v-for="line in LOG_LINES" :key="line.level" class="arrivals__log"><span :class="`is-${line.level.toLowerCase()}`">{{ line.level }}</span>{{ line.text }}</span>
      </ArrivedSignal>
      <ArrivedSignal feature="metrics" title="Metrics" link="About metrics" :is-empty="!isArriving">
        http.server.request.duration <span class="is-dim">{{ run.metricValue }}</span><br>
        <span class="is-dim">and {{ run.metrics - 1 }} more, from {{ run.metricsAbout }}</span>
      </ArrivedSignal>
      <p v-if="isArriving && setup.port === 'none'" class="arrivals__default">
        With no address the SDK sends to your own machine: gRPC to <code>4317</code>, HTTP to <code>4318</code>. Buggregator listens on both.
      </p>
    </div>
    <p class="sr-only" aria-live="polite">{{ told }}</p>
  </div>
</template>

<style scoped>
.arrivals {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 18px 20px 18px 56px;
  background: #141c2b;
}

.arrivals h2 {
  display: flex;
  flex-wrap: wrap;
  gap: 0 12px;
  align-items: center;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.arrivals h2 span {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-weight: 500;
  color: #aab2bf;
}

.arrivals__list {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
}

.arrivals__list--new > * {
  animation: arrive 0.28s cubic-bezier(0.2, 0.8, 0.3, 1) both;
}

.arrivals__list--new > :nth-child(2) { animation-delay: 0.08s; }
.arrivals__list--new > :nth-child(3) { animation-delay: 0.16s; }

@keyframes arrive {
  from {
    opacity: 0;
    transform: translateX(-8px);
  }
}

.arrivals__why,
.arrivals__default {
  padding: 13px 16px;
  border: 1px solid #7f3345;
  border-radius: 10px;
  background: #24141c;
  font-size: 15px;
  line-height: 1.5;
  color: #fde2e7;
}

.arrivals__why button {
  min-height: 44px;
  margin-top: 8px;
  padding: 0 20px;
  border-radius: 12px;
  background: theme('colors.accent.strong');
  font-size: 14px;
  font-weight: 500;
  color: #fff;
}

.arrivals__why button:hover {
  background: theme('colors.accent.strong-hover');
}

.arrivals__why button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.arrivals__default {
  border-color: #1f5136;
  background: #10201a;
  color: #d1fae5;
}

.arrivals__default code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.88em;
  font-weight: 500;
  color: #fff;
}

.arrivals__bar {
  display: block;
  height: 8px;
  margin-top: 6px;
  border-radius: 2px;
  background: #fb7185;
}

.arrivals__log {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.arrivals__log > span {
  display: inline-block;
  width: 46px;
}

.is-failed { color: #fb7185; }
.is-dim { color: #aab2bf; }
.is-info { color: #86efac; }
.is-warn { color: #fde68a; }
.is-error { color: #fda4af; }

@media (max-width: 1199px) {
  .arrivals {
    padding-left: 20px;
  }
}

@media (max-width: 899px) {
  .arrivals {
    padding: 46px 16px 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .arrivals__list--new > * {
    animation: none;
  }
}
</style>
