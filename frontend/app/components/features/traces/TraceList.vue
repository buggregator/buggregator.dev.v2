<script setup lang="ts">
import TraceSort from './TraceSort.vue'
import SourceTag from './SourceTag.vue'
import TraceStatus from './TraceStatus.vue'
import { formatDuration, type Trace, type TraceFilters } from './trace'
import { focusSibling } from '~/components/features/page/row-keys'

// The list of traces: a row opens its trace, ↑ and ↓ go from row to row.
const props = defineProps<{ traces: Trace[], openId: string, longestMs: number, sort: TraceFilters['sort'] }>()
const emit = defineEmits<{ 'open': [id: string, by: 'click' | 'key'], 'reset': [], 'update:sort': [sort: TraceFilters['sort']] }>()

// On a phone the list starts with four rows.
const PHONE_ROWS = 4
const isAllShown = ref(false)
const list = ref<HTMLElement | null>(null)

const parts = (name: string) => name.match(/^([A-Z]+) (.+)$/)?.slice(1) ?? [null, name]

function onKeydown(event: KeyboardEvent) {
  const row = focusSibling(event, '.trace-row')
  if (row?.dataset.id) emit('open', row.dataset.id, 'key')
}

// So does this one: the focus goes on to the first row.
async function reset() {
  emit('reset')
  await nextTick()
  list.value?.querySelector<HTMLElement>('.trace-row')?.focus()
}

// The button goes away: the focus goes on to the first row it showed.
async function showAll() {
  isAllShown.value = true
  await nextTick()
  list.value?.querySelectorAll<HTMLElement>('.trace-row')[PHONE_ROWS]?.focus()
}
</script>

<template>
  <div class="trace-list" :class="{ 'trace-list--all': isAllShown }">
    <div class="trace-list__head">
      <span aria-live="polite">{{ traces.length }} {{ traces.length === 1 ? 'trace' : 'traces' }}</span>
      <TraceSort :model-value="sort" @update:model-value="emit('update:sort', $event)" />
    </div>
    <ul v-if="traces.length" ref="list" class="trace-list__rows" @keydown="onKeydown">
      <li v-for="trace in traces" :key="trace.id">
        <button
          type="button"
          class="trace-row"
          :class="{ 'trace-row--failed': trace.errorCount }"
          :data-id="trace.id"
          :aria-pressed="trace.id === openId"
          @click="emit('open', trace.id, 'click')"
        >
          <TraceStatus :is-failed="trace.errorCount > 0" :word="trace.errorCount ? 'error' : 'ok'" is-word-hidden />
          <span class="trace-row__main">
            <span class="trace-row__name"><i v-if="parts(trace.name)[0]">{{ parts(trace.name)[0] }}&nbsp;</i>{{ parts(trace.name)[1] }}</span>
            <span class="trace-row__info">
              <SourceTag :source="trace.source" />
              <span class="trace-row__services">{{ trace.services.join(' → ') }}</span>
              <span v-if="trace.errorCount" class="trace-row__errors">{{ trace.errorCount }} errors</span>
            </span>
          </span>
          <span>
            <span class="trace-row__time">{{ formatDuration(trace.durationMs) }}</span>
            <span class="trace-row__bar"><i :style="{ width: `${Math.max(2, trace.durationMs / longestMs * 100)}%` }" /></span>
          </span>
        </button>
      </li>
    </ul>
    <div v-else class="trace-list__none">
      No trace matches these filters.
      <button type="button" class="trace-list__reset" @click="reset">Reset filters</button>
    </div>
    <button v-if="traces.length > PHONE_ROWS && !isAllShown" type="button" class="trace-list__more" @click="showAll">Show all traces</button>
  </div>
</template>

<style scoped>
.trace-list {
  min-width: 0;
  border-right: 1px solid var(--line);
}

.trace-list__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 40px;
  padding: 0 14px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
  color: var(--text-3);
}

.trace-list__rows {
  margin: 0;
  padding: 0;
  list-style: none;
}

.trace-row {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) 92px;
  gap: 0 8px;
  align-items: center;
  width: 100%;
  min-height: 52px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--line);
  text-align: left;
}

.trace-row:hover {
  background: var(--surface-2);
}

.trace-row[aria-pressed="true"] {
  background: var(--surface-2);
  box-shadow: inset 3px 0 0 var(--link);
}

.trace-row:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.trace-row__main {
  min-width: 0;
}

.trace-row__name {
  display: block;
  overflow: hidden;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.45;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text);
}

.trace-row__name i {
  font-style: normal;
  font-weight: 400;
  color: var(--text-3);
}

.trace-row__info {
  display: flex;
  gap: 7px;
  align-items: center;
  overflow: hidden;
  font-size: 12.5px;
  line-height: 1.6;
  white-space: nowrap;
  color: var(--text-3);
}

.trace-row[aria-pressed="true"] :is(.trace-row__info, .trace-row__name i) {
  color: var(--text-2);
}

.trace-row__services {
  overflow: hidden;
  text-overflow: ellipsis;
}

.trace-row .trace-row__errors {
  color: theme('colors.err.DEFAULT');
}

.trace-row__time {
  display: block;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  text-align: right;
  color: var(--text);
}

.trace-row__bar {
  display: block;
  height: 4px;
  margin-top: 6px;
  border-radius: 2px;
  background: var(--line);
}

.trace-row__bar i {
  display: block;
  height: 100%;
  margin-left: auto;
  border-radius: 2px;
  background: var(--ink-400);
}

.trace-row--failed .trace-row__bar i {
  background: theme('colors.err.DEFAULT');
}

.trace-list__none {
  display: grid;
  gap: 12px;
  justify-items: center;
  padding: 36px 20px;
  font-size: 15px;
  text-align: center;
  color: var(--text-2);
}

.trace-list__reset {
  min-height: 44px;
  padding: 0 20px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text);
}

.trace-list__reset:hover {
  background: theme('colors.landing-elevated');
}

.trace-list__more {
  display: none;
}

.trace-list__reset:focus-visible,
.trace-list__more:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

@media (max-width: 1199px) {
  .trace-row {
    grid-template-columns: 22px minmax(0, 1fr) 72px;
  }
}

@media (max-width: 899px) {
  .trace-list {
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }

  .trace-list:not(.trace-list--all) li:nth-child(n + 5) {
    display: none;
  }

  .trace-list__more {
    display: block;
    width: 100%;
    min-height: 46px;
    background: var(--surface-2);
    font-size: 14px;
    font-weight: 500;
  }

  .trace-list__more:hover {
    background: var(--surface-2);
  }
}

@media (max-width: 767px) {
  .trace-list__head {
    height: 46px;
  }
}
</style>
