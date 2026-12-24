<script setup lang="ts">
import FeatureSwitch from '~/components/features/page/FeatureSwitch.vue'
import LitCode from './LitCode.vue'
import { segmentBars, unnamedStretch, type RunSet } from './runs'
import { CONTROLLER } from './samples'
import TimeAxis from './TimeAxis.vue'

// The same invoice request twice: with an empty stretch, and with its PDF
// named. The dashed frame is the page's explanation, the app draws none.
const props = defineProps<{ invoice: RunSet['invoice'] }>()

const ROW_NAMES: Record<string, string> = { 'db.shop': 'query', http: 'HTTP call', pdf: 'PDF', view: 'view' }

const isNamed = ref(false)
const run = computed(() => props.invoice[isNamed.value ? 'named' : 'unnamed'])
const rows = computed(() => {
  const bars = segmentBars(run.value)
  return run.value.segments.map(([, ms, type], i) => ({
    type,
    name: ROW_NAMES[type] ?? type,
    time: `${ms < 10 ? ms.toFixed(1) : Math.round(ms)} ms`,
    style: { left: `${bars[i]!.left}%`, width: `${bars[i]!.width}%` },
  }))
})
const gap = computed(() => isNamed.value ? null : unnamedStretch(run.value))
</script>

<template>
  <div class="stretch">
    <div>
      <div class="stretch__top">
        <b>GET /orders/{number}/invoice, {{ run.ms }} ms</b>
        <FeatureSwitch v-model="isNamed">Name the PDF</FeatureSwitch>
      </div>
      <div class="stretch__run">
        <TimeAxis class="stretch__axis" :ms="run.ms" />
        <div class="stretch__rows">
          <div v-for="row in rows" :key="row.type" class="stretch__row">
            <span>{{ row.name }} <small>{{ row.time }}</small></span>
            <div><i :class="`stretch__bar--${row.type}`" :style="row.style" /></div>
          </div>
          <div v-if="gap" class="stretch__plot">
            <p :style="{ left: `${gap.left}%`, width: `${gap.width}%` }">{{ Math.round(gap.ms) }} ms<br>without a name</p>
          </div>
        </div>
      </div>
    </div>
    <div>
      <div class="stretch__code"><LitCode :lines="CONTROLLER[isNamed ? 'named' : 'unnamed']" label="The controller" /></div>
      <p class="stretch__story" aria-live="polite">
        {{ isNamed
          ? 'Now the PDF has a row of its own, and it is most of the request.'
          : 'The query, the HTTP call and the view are there by themselves. What your own code does in between is an empty stretch.' }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.stretch {
  --names-width: 168px;

  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 440px);
  gap: 28px;
  align-items: start;
}

.stretch__top {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.stretch__top b {
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
}

.stretch__run {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 6px;
}

.stretch__axis {
  margin-left: var(--names-width);
  border-left: 1px solid var(--line);
}

.stretch__rows {
  position: relative;
}

.stretch__row {
  display: grid;
  grid-template-columns: var(--names-width) minmax(0, 1fr);
  height: 40px;
}

.stretch__row + .stretch__row {
  border-top: 1px solid var(--surface-2);
}

.stretch__row > span {
  padding-left: 12px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 40px;
  white-space: nowrap;
  color: var(--text);
}

.stretch__row small {
  font-size: 12px;
  color: var(--text-3);
}

.stretch__row > div {
  position: relative;
  border-left: 1px solid var(--line);
}

.stretch__row i {
  position: absolute;
  top: 9px;
  bottom: 9px;
  min-width: 4px;
  border-radius: 3px;
  background: var(--text-3);
}

.stretch__row .stretch__bar--view {
  right: 0;
  background: var(--action);
}

.stretch__row .stretch__bar--pdf { background: var(--accent); }

.stretch__plot {
  position: absolute;
  inset: 0 0 0 var(--names-width);
  pointer-events: none;
}

.stretch__plot p {
  position: absolute;
  top: 0;
  bottom: 0;
  display: grid;
  place-content: center;
  padding: 4px;
  border: 1.5px dashed var(--accent);
  border-radius: 6px;
  background: var(--accent-soft);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5;
  text-align: center;
  color: var(--accent-text);
}

.stretch__code {
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
}

.stretch__story {
  margin-top: 18px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 1099px) {
  .stretch {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 599px) {
  .stretch {
    --names-width: 112px;
  }

  .stretch__row > span {
    padding: 4px 0 0 8px;
    font-size: 12px;
    line-height: 1.35;
  }

  .stretch__row small {
    display: block;
  }
}
</style>
