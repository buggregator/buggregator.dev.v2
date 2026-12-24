<script setup lang="ts">
import { traceEnd, type SpanRow, type Trace } from './trace'
import { focusSibling } from '~/components/features/page/row-keys'

// The spans of one trace on its time line; ↑ and ↓ go from span to span. The
// dashed line is the end of the request, where work went on after it.
const props = defineProps<{ trace: Trace, rows: SpanRow[], colors: Record<string, string>, openId: string }>()
const emit = defineEmits<{ open: [id: string, by: 'click' | 'key'] }>()

const end = computed(() => traceEnd(props.rows))
const isLate = computed(() => end.value > props.trace.requestMs + 1)
const percent = (ms: number) => `${ms / end.value * 100}%`

function onKeydown(event: KeyboardEvent) {
  const row = focusSibling(event, '.span-row')
  if (row?.dataset.id) emit('open', row.dataset.id, 'key')
}
</script>

<template>
  <div>
    <div class="waterfall" :class="{ 'waterfall--long': rows.length > 12 }" @keydown="onKeydown">
      <button
        v-for="(row, i) in rows"
        :key="`${trace.id}-${row.id}`"
        type="button"
        class="span-row"
        :class="{ 'span-row--failed': row.isFailed }"
        :data-id="row.id"
        :aria-pressed="row.id === openId"
        @click="emit('open', row.id, 'click')"
      >
        <span class="span-row__name" :style="{ paddingLeft: `${Math.min(row.depth, 5) * 13}px` }">
          <i :style="{ background: colors[row.service] }" /><span class="sr-only">{{ row.service }}, </span>{{ row.name }}
        </span>
        <span class="span-row__track">
          <i :style="{ left: percent(row.startMs), width: percent(row.durationMs), background: colors[row.service], animationDelay: `${Math.min(i, 12) * 25}ms` }" />
          <u v-if="isLate" :style="{ left: percent(trace.requestMs) }" />
        </span>
        <span class="span-row__time">{{ row.durationMs }} ms<span v-if="row.isFailed" class="sr-only">, failed</span></span>
      </button>
    </div>
    <p class="waterfall-note">
      <template v-if="isLate"><u /><span class="waterfall-note__text">The request ended at {{ trace.requestMs }} ms. Work went on until {{ end }} ms.</span></template>
      <template v-else><span v-for="(color, service) in colors" :key="service"><i :style="{ background: color }" />{{ service }}</span></template>
    </p>
  </div>
</template>

<style scoped>
.waterfall {
  position: relative;
  max-height: 318px;
  padding: 6px 0;
  overflow: auto;
}

.span-row {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 268px) minmax(0, 1fr) 72px;
  gap: 12px;
  align-items: center;
  width: 100%;
  height: 26px;
  padding: 0 18px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  text-align: left;
  color: var(--text-2);
}

.span-row:hover {
  background: var(--surface-2);
}

.span-row[aria-pressed="true"] {
  background: var(--surface-2);
  box-shadow: inset 3px 0 0 var(--link);
}

.span-row:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.span-row__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.span-row__name i,
.waterfall-note i {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 7px;
  border-radius: 2px;
}

.span-row--failed .span-row__name {
  font-weight: 500;
  color: var(--err);
}

.span-row__track {
  position: relative;
  height: 14px;
  border-radius: 3px;
  background: var(--surface-2);
}

.span-row__track i {
  position: absolute;
  top: 0;
  bottom: 0;
  min-width: 3px;
  border-radius: 3px;
  transform-origin: left;
  animation: span-grow 450ms cubic-bezier(0.2, 0.8, 0.3, 1) both;
}

.span-row--failed .span-row__track i {
  box-shadow: 0 0 0 1.5px theme('colors.err.DEFAULT');
}

.span-row__track u {
  position: absolute;
  top: -7px;
  bottom: -7px;
  border-left: 1.5px dashed var(--ink-200);
  opacity: 0.75;
}

.span-row__time {
  font-weight: 500;
  text-align: right;
}

@keyframes span-grow {
  from { transform: scaleX(0); }
}

.waterfall-note {
  display: flex;
  flex-wrap: wrap;
  gap: 0 12px;
  align-items: center;
  min-height: 26px;
  padding: 4px 18px 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-2);
}

.waterfall-note__text {
  flex: 1;
}

.waterfall-note u {
  height: 14px;
  margin-right: -4px;
  border-left: 1.5px dashed var(--ink-200);
}

@media (prefers-reduced-motion: reduce) {
  .span-row__track i {
    animation: none;
  }
}

@media (max-width: 1199px) {
  .span-row {
    grid-template-columns: minmax(0, 200px) minmax(0, 1fr) 64px;
  }
}

@media (max-width: 639px) {
  .waterfall {
    max-height: none;
  }

  .waterfall--long {
    max-height: 420px;
  }

  .span-row {
    grid-template-columns: minmax(0, 1fr) 60px;
    gap: 4px 10px;
    height: auto;
    min-height: 44px;
    padding: 7px 14px;
  }

  .span-row__track {
    grid-row: 2;
    grid-column: 1 / -1;
    height: 8px;
  }

  .span-row__track u {
    top: -4px;
    bottom: -4px;
  }

  .waterfall-note {
    padding: 4px 14px 0;
  }
}
</style>
