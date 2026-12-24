<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import CollectorDrawing from './CollectorDrawing.vue'
import PlainSwitch from './PlainSwitch.vue'
import { collectorConfig, copyWords, FIRST_COLLECTOR, tallDrawing, wideDrawing, type CollectorSetup } from './collector'
import { SIGNALS } from './otlp-path'

// One more exporter in a Collector that already runs: switch what the copy
// carries, the drawing and the config follow.
const SWITCHES: Array<{ key: keyof CollectorSetup, label: string }> = [
  { key: 'traces', label: 'Traces' },
  { key: 'logs', label: 'Logs' },
  { key: 'metrics', label: 'Metrics' },
  { key: 'hasProject', label: 'Into project “shop”' },
  { key: 'isOld', label: 'Older Collector' },
]

const setup = ref<CollectorSetup>({ ...FIRST_COLLECTOR })
const lines = computed(() => collectorConfig(setup.value))
const words = computed(() => copyWords(setup.value))
const copied = computed(() => SIGNALS.filter(signal => setup.value[signal]))
</script>

<template>
  <div class="collector">
    <div>
      <CollectorDrawing class="collector__wide" :drawing="wideDrawing(words)" :copied="copied" />
      <CollectorDrawing class="collector__tall" :drawing="tallDrawing(words)" :copied="copied" />
      <div class="collector__switches">
        <PlainSwitch v-for="s in SWITCHES" :key="s.key" v-model="setup[s.key]">{{ s.label }}</PlainSwitch>
      </div>
      <p class="collector__note">
        Older versions know the exporter only as <code>otlphttp</code>. New ones take both names and warn about the old one.
        Create the project first: data for an unknown project goes to <code>default</code>.
      </p>
    </div>
    <pre class="collector__config" tabindex="0" role="region" aria-label="Collector configuration"><span v-for="(line, i) in lines" :key="i" :class="{ 'is-added': line.isAdded }"><CodeText :code="line.text" lang="yaml" />{{ '\n' }}</span></pre>
  </div>
</template>

<style scoped>
.collector {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.collector__switches {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  margin-top: 18px;
  font-size: 14px;
  font-weight: 500;
}

.collector__note {
  max-width: 46em;
  margin-top: 20px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.collector__note code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.88em;
  font-weight: 500;
  color: var(--text);
}

.collector__config {
  margin: 0;
  padding: 18px 0;
  overflow-x: auto;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.7;
  color: theme('colors.code.text');
}

.collector__config:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.collector__config > span {
  display: block;
  width: max-content;
  min-width: 100%;
  padding: 0 18px;
}

.collector__config .is-added {
  background: var(--ok-bg);
  box-shadow: inset 3px 0 0 var(--ok);
}

.collector__tall {
  display: none;
}

@media (max-width: 1199px) {
  .collector {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .collector__config {
    padding: 14px 0;
    font-size: 12px;
  }

  .collector__config span {
    padding: 0 14px;
  }
}

@media (max-width: 599px) {
  .collector__wide {
    display: none;
  }

  .collector__tall {
    display: block;
  }
}
</style>
