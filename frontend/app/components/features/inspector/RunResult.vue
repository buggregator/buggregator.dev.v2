<script setup lang="ts">
import CodeWords from '~/components/ui/CodeWords.vue'
import { LIMIT_MB, LOAD_WAYS, rowHeight, segmentBars, TIMELINE_HEIGHT, type LoadWay, type Run } from './runs'
import TimeAxis from './TimeAxis.vue'

// One run as Inspector shows it: peak, facts, timeline, and what happened in
// words. The bar with the limit is the page's own, the app gives the number.
const props = defineProps<{ run: Run, way: LoadWay, story: string }>()

const METER_MB = 134
const isFailed = computed(() => props.run.result === 'error')
const barColor = computed(() => {
  if (isFailed.value) return 'var(--err)'
  // Red is for the run that failed: a get() that made it is amber.
  return props.way === 'get' ? 'var(--warn)' : LOAD_WAYS.find(w => w.value === props.way)!.color
})
const bars = computed(() => segmentBars(props.run))
const rowStyle = computed(() => {
  const height = rowHeight(props.run.segments.length)
  return { '--row-height': `${height}px`, '--row-gap': `${height > 12 ? 5 : 0}px` }
})
</script>

<template>
  <div class="run">
    <h2>orders:export</h2>

    <div class="run__memory">
      <p class="run__peak"><span>Memory peak</span><b>{{ run.peak.toFixed(2) }} MB</b></p>
      <div class="run__meter" aria-hidden="true">
        <i :style="{ width: `${run.peak / METER_MB * 100}%`, background: barColor }" />
        <u :style="{ left: `${LIMIT_MB / METER_MB * 100}%` }" />
      </div>
      <p class="run__scale"><span>0</span><span>memory_limit {{ LIMIT_MB }} MB</span></p>
    </div>

    <dl class="run__facts">
      <div><dt>Duration</dt><dd>{{ run.ms }} ms</dd></div>
      <div><dt>Result</dt><dd :class="isFailed ? 'run__error' : 'run__success'">{{ run.result.toUpperCase() }}</dd></div>
      <div><dt>Type</dt><dd>command</dd></div>
    </dl>

    <!-- The sentence below says the same to a screen reader. -->
    <div class="run__timeline" aria-hidden="true">
      <TimeAxis :ms="run.ms" />
      <div class="run__rows" :style="{ ...rowStyle, height: `${TIMELINE_HEIGHT}px` }">
        <div v-for="(bar, i) in bars" :key="`${way}-${run.ms}-${i}`" class="run__row">
          <i :class="`run__bar--${bar.type}`" :style="{ left: `${Math.min(bar.left, 99)}%`, width: `${bar.width}%`, animationDelay: `${Math.min(i * 6, 220)}ms` }" />
          <em v-if="bar.label" :style="bar.isLabelLeft ? { right: `${101 - bar.left}%` } : { left: `${bar.left + bar.width + 1}%` }">{{ bar.label }}</em>
        </div>
      </div>
    </div>

    <div class="run__story-room" aria-live="polite">
      <p class="run__story" :class="{ 'run__story--failed': isFailed }"><CodeWords :text="story" /></p>
    </div>
  </div>
</template>

<style scoped>
.run {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: 16px 20px;
}

.run h2 {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
}

.run__memory {
  padding: 12px 14px 13px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--code-bg);
}

.run__peak,
.run__scale {
  display: flex;
  gap: 12px;
  align-items: baseline;
  justify-content: space-between;
  font-size: 14px;
  color: var(--text-2);
}

.run__scale {
  margin-top: 9px;
  font-size: 13px;
}

.run__peak b {
  font-size: 26px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
  color: var(--text);
}

.run__meter {
  position: relative;
  height: 22px;
  margin-top: 10px;
  border-radius: 5px;
  background: var(--surface-2);
}

.run__meter i {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 5px;
  transition: width 450ms cubic-bezier(0.2, 0.8, 0.3, 1);
}

.run__meter u {
  position: absolute;
  top: -4px;
  bottom: -4px;
  border-left: 2px dashed var(--text-2);
}

.run__facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
}

.run__facts div {
  min-width: 0;
  padding: 9px 12px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--code-bg);
}

.run__facts dt {
  font-size: 12px;
  color: var(--text-3);
}

.run__facts dd {
  margin: 0;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.5;
}

.run__facts .run__error { color: theme('colors.err.DEFAULT'); }
.run__facts .run__success { color: theme('colors.ok.DEFAULT'); }

.run__timeline {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 6px;
}

.run__rows {
  position: relative;
  background: repeating-linear-gradient(90deg, transparent 0 calc(20% - 1px), var(--surface-2) calc(20% - 1px) 20%);
}

.run__row {
  position: relative;
  height: var(--row-height);
}

.run__row i {
  position: absolute;
  top: var(--row-gap);
  bottom: var(--row-gap);
  min-width: 4px;
  border-radius: 3px;
  background: var(--text-3);
  transform-origin: left;
  animation: run-bar 300ms cubic-bezier(0.2, 0.8, 0.3, 1) both;
}

.run__row .run__bar--exception {
  min-width: 5px;
  background: theme('colors.err.DEFAULT');
}

.run__row em {
  position: absolute;
  top: 50%;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-style: normal;
  font-variant-ligatures: none;
  line-height: 1.6;
  white-space: nowrap;
  color: var(--text);
  transform: translateY(-50%);
}

/* Room for the longest sentence: the page stands still between runs. */
.run__story-room {
  min-height: 69px;
}

.run__story {
  padding: 11px 14px;
  border: 1px solid var(--ok-line);
  border-radius: 8px;
  background: var(--ok-bg);
  font-size: 15px;
  line-height: 1.5;
  color: var(--text);
}

.run__story--failed {
  border-color: var(--err-line);
  background: var(--err-bg);
}

.run__story :deep(code) {
  overflow-wrap: anywhere;
  font-weight: 500;
  color: var(--text);
}

@keyframes run-bar {
  from { transform: scaleX(0); }
}

@media (max-width: 599px) {
  .run {
    padding: 14px;
  }

  .run__facts {
    gap: 6px;
  }

  .run__facts div {
    padding: 8px 9px;
  }

  .run__facts dd {
    font-size: 13px;
  }

  .run__story-room {
    min-height: 114px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .run__row i {
    animation: none;
  }

  .run__meter i {
    transition: none;
  }
}
</style>
