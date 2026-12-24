<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import LogLevel from './LogLevel.vue'
import MarkedText from './MarkedText.vue'
import { isOriginSearched, isValueSearched, SOURCE_LABELS, type LogLine } from './log-stream'

// One line of the stream; open, it shows its data under it.
const props = defineProps<{ line: LogLine, terms: string[], isOpen: boolean, canOpenRequest: boolean }>()
const emit = defineEmits<{ toggle: [], request: [] }>()

// Beside the message: the first two values, the trace id is no news there.
const beside = computed(() => props.line.data.filter(([key]) => key !== 'trace_id').slice(0, 2))
const termsOf = (key: string) => isValueSearched(props.line, key) ? props.terms : []
</script>

<template>
  <li>
    <button type="button" class="log-row" :aria-expanded="isOpen" @click="emit('toggle')">
      <span class="log-row__quiet">{{ line.at }}</span>
      <LogLevel :level="line.level" />
      <span><span class="log-row__source">{{ SOURCE_LABELS[line.source] }}</span></span>
      <MarkedText class="log-row__quiet log-row__origin" :text="line.origin" :terms="isOriginSearched(line) ? terms : []" />
      <MarkedText class="log-row__body" :text="line.body" :terms="terms" />
      <span class="log-row__beside"><template v-for="[key, value] in beside" :key="key">{{ key }}=<MarkedText :text="value" :terms="terms" />{{ ' ' }}</template></span>
    </button>
    <div v-if="isOpen" class="log-row__data">
      <div>
        <p v-for="[key, value] in line.data" :key="key"><span>{{ key }}</span>: <MarkedText class="log-row__value" :text="value" :terms="termsOf(key)" /></p>
        <p v-if="!line.data.length">no data with this line</p>
      </div>
      <button v-if="line.traceId && canOpenRequest" type="button" class="log-row__request" @click="emit('request')"><FeatureIcon name="trace" />All lines of this request</button>
    </div>
  </li>
</template>

<style scoped>
.log-row {
  display: grid;
  grid-template-columns: 104px 52px 76px 86px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  width: 100%;
  min-height: 33px;
  padding: 0 16px;
  border-bottom: 1px solid var(--surface-2);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.5;
  text-align: left;
  color: var(--code-text);
}

.log-row:hover {
  background: var(--surface);
}

.log-row[aria-expanded="true"] {
  background: var(--surface-2);
  box-shadow: inset 3px 0 0 var(--link);
}

.log-row:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.log-row__quiet {
  white-space: nowrap;
  color: var(--text-3);
}

.log-row__source {
  display: inline-block;
  padding: 0 5px;
  border: 1px solid var(--line-strong);
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  line-height: 17px;
  white-space: nowrap;
  color: var(--text-2);
}

.log-row__body {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.log-row__beside {
  max-width: 260px;
  overflow: hidden;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text-3);
}

.log-row[aria-expanded="true"] :is(.log-row__quiet, .log-row__beside) {
  color: var(--text-2);
}

.log-row__data {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 12px 24px;
  padding: 12px 16px 14px;
  border-bottom: 1px solid var(--line);
  background: var(--code-bg);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.65;
  color: var(--text-2);
}

.log-row__data p > span:first-child {
  color: var(--code-key);
}

.log-row__value {
  overflow-wrap: anywhere;
  color: var(--code-str);
}

.log-row__request {
  --icon-size: 20px;

  display: inline-flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  align-self: start;
  min-height: 44px;
  padding: 0 20px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-family: "DM Sans", sans-serif;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--text);
}

.log-row__request:hover {
  background: theme('colors.landing-elevated');
}

.log-row__request:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

@media (max-width: 1099px) {
  .log-row {
    grid-template-columns: 100px 50px 74px 80px minmax(0, 1fr);
  }

  .log-row__beside {
    display: none;
  }
}

@media (max-width: 639px) {
  .log-row {
    grid-template-columns: auto auto auto minmax(0, 1fr);
    gap: 1px 9px;
    min-height: 50px;
    padding: 7px 12px;
    font-size: 12.5px;
  }

  .log-row__origin {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .log-row__body {
    grid-column: 1 / -1;
    overflow-wrap: anywhere;
    white-space: normal;
  }

  .log-row__data {
    grid-template-columns: minmax(0, 1fr);
    padding: 12px;
  }
}
</style>
