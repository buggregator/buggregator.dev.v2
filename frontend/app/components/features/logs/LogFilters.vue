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
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}

.log-filters__search {
  --icon-size: 18px;

  position: relative;
}

.log-filters__search > .feature-icon {
  position: absolute;
  top: 12px;
  left: 12px;
  color: var(--text-3);
}

.log-filters__search input {
  width: 100%;
  height: 42px;
  padding: 0 44px 0 40px;
  border: 1px solid var(--line-strong);
  border-radius: 9px;
  background: var(--code-bg);
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-variant-ligatures: none;
  color: var(--text);
}

.log-filters__search input::placeholder {
  color: var(--text-3);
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
  color: var(--text-2);
}

.log-filters__search button:hover {
  color: var(--text);
}

.log-filters__try {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  font-size: 14px;
  color: var(--text-2);
}

.log-filters__try button {
  min-height: 32px;
  padding: 0 10px;
  border: 1px dashed var(--line-strong);
  border-radius: 7px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  font-variant-ligatures: none;
  color: var(--text);
}

.log-filters__try button:hover {
  border-style: solid;
  background: var(--surface-2);
}

.log-filters__levels {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.log-filters__levels button {
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid var(--line-strong);
  border-radius: 7px;
  background: var(--bg);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--code-text);
}

.log-filters__levels span {
  color: var(--text-3);
}

.log-filters__levels button:hover {
  background: var(--surface-2);
}

.log-filters__levels button[aria-pressed="true"] {
  border-color: var(--action);
  background: var(--info-bg);
  font-weight: 600;
}

.log-filters__levels button[aria-pressed="true"] span {
  color: var(--text-2);
}

.log-filters :is(input, button):focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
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
