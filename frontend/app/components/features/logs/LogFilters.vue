<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { outlineIcon } from '~/data/feature-icons'
import { LOG_LEVELS, levelLabel, type LogFilters, type LogLevel, type LogSource } from './log-stream'
import { TRY_SEARCHES } from './log-story'

// The bar of the drawn Logs screen: search, sources, searches to try, levels.
const props = defineProps<{
  filters: LogFilters
  sourceCounts: Record<LogSource | 'all', number>
  levelCounts: Record<LogLevel, number>
}>()
const emit = defineEmits<{ search: [text: string], source: [source: LogFilters['source']], level: [level: LogLevel], try: [text: string], clear: [] }>()

const CROSS = outlineIcon('M18 6l-12 12', 'M6 6l12 12')

const sources = computed(() => [
  { value: 'all' as const, label: 'All', count: props.sourceCounts.all },
  { value: 'monolog' as const, label: 'Monolog', count: props.sourceCounts.monolog },
  { value: 'sentry' as const, label: 'Sentry', count: props.sourceCounts.sentry },
  { value: 'otel' as const, label: 'OpenTelemetry', count: props.sourceCounts.otel },
])

const input = ref<HTMLInputElement | null>(null)
defineExpose({ focus: () => input.value?.focus({ preventScroll: true }) })
</script>

<template>
  <div class="log-filters">
    <div class="log-filters__search">
      <FeatureIcon name="search" />
      <input
        ref="input"
        type="text"
        aria-label="Search logs"
        placeholder="Search messages and data"
        autocomplete="off"
        spellcheck="false"
        maxlength="80"
        :value="filters.search"
        @input="emit('search', ($event.target as HTMLInputElement).value)"
      >
      <button v-if="filters.search" type="button" aria-label="Clear the search" @click="emit('clear')"><FeatureIcon :svg="CROSS" /></button>
    </div>
    <SegmentedButtons class="log-filters__sources" :model-value="filters.source" :options="sources" label="Source" tone="app" @update:model-value="emit('source', $event)" />
    <div class="log-filters__try">
      <span>Try</span>
      <button v-for="text in TRY_SEARCHES" :key="text" type="button" @click="emit('try', text)">{{ text }}</button>
    </div>
    <div class="log-filters__levels" role="group" aria-label="Level">
      <button v-for="level in LOG_LEVELS" :key="level" type="button" :aria-pressed="filters.levels.includes(level)" @click="emit('level', level)">
        {{ levelLabel(level) }} <span>{{ levelCounts[level] }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.log-filters {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px 14px;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #374151;
  background: #1f2937;
}

.log-filters__search {
  --icon-size: 18px;

  position: relative;
}

.log-filters__search > .feature-icon {
  position: absolute;
  top: 12px;
  left: 12px;
  color: #aab2bf;
}

.log-filters__search input {
  width: 100%;
  height: 42px;
  padding: 0 44px 0 40px;
  border: 1px solid #4b5563;
  border-radius: 9px;
  background: #0d1420;
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-variant-ligatures: none;
  color: #fff;
}

.log-filters__search input::placeholder {
  color: #aab2bf;
}

.log-filters__search button {
  position: absolute;
  top: 1px;
  right: 1px;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  color: #c3cad5;
}

.log-filters__search button:hover {
  color: #fff;
}

.log-filters__try {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  font-size: 14px;
  color: #c3cad5;
}

.log-filters__try button {
  min-height: 32px;
  padding: 0 10px;
  border: 1px dashed #6b7280;
  border-radius: 7px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  font-variant-ligatures: none;
  color: #fff;
}

.log-filters__try button:hover {
  border-style: solid;
  background: #273244;
}

.log-filters__levels {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.log-filters__levels button {
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid #4b5563;
  border-radius: 7px;
  background: #111827;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  color: #e5e7eb;
}

.log-filters__levels span {
  color: #aab2bf;
}

.log-filters__levels button:hover {
  background: #273244;
}

.log-filters__levels button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: #1c3354;
  font-weight: 600;
}

.log-filters__levels button[aria-pressed="true"] span {
  color: #dbeafe;
}

.log-filters :is(input, button):focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

@media (max-width: 1099px) {
  .log-filters {
    grid-template-columns: minmax(0, 1fr);
  }

  .log-filters__sources {
    justify-self: start;
  }
}

@media (max-width: 767px) {
  .log-filters__search input {
    height: 46px;
  }

  .log-filters__search > .feature-icon {
    top: 14px;
  }

  .log-filters__search button {
    width: 44px;
    height: 44px;
  }

  .log-filters__try button,
  .log-filters__levels button {
    min-height: 44px;
  }
}

@media (max-width: 639px) {
  .log-filters {
    padding: 12px;
  }

  .log-filters__levels {
    flex-wrap: nowrap;
    margin: 0 -12px;
    padding: 4px 12px;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .log-filters__levels button {
    flex: none;
  }
}
</style>
