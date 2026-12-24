<script setup lang="ts">
import { ANNA, barsAt, SCALE_SECONDS, type QueueRun } from './queue-run'
import { JOBS } from './queue-story'

// The five jobs in time: hatched while a job waits, solid while it runs.
const props = defineProps<{ run: QueueRun, at: number }>()

const TICKS = [0, 5, 10, 15, 20]
const percent = (seconds: number) => `${seconds / SCALE_SECONDS * 100}%`
const rows = computed(() => props.run.jobs.map((job, i) => {
  const { wait, run } = barsAt(job, props.at)
  return {
    name: JOBS[i]!.name,
    isAnna: i === ANNA,
    wait: { left: percent(wait.from), width: percent(wait.length) },
    // Its bar is never thinner than 3 px, so it is not drawn before it starts.
    run: props.at >= job.started ? { left: percent(run.from), width: percent(run.length) } : null,
  }
}))
// The picture in words: the whole run, it does not change while it plays.
const label = computed(() => props.run.jobs
  .map((job, i) => `${JOBS[i]!.name}: in line at ${job.queued.toFixed(1)} s, starts at ${job.started.toFixed(1)} s, done at ${job.ended.toFixed(1)} s`)
  .join('. '))
</script>

<template>
  <div class="queue-chart" role="img" :aria-label="label">
    <div v-for="row in rows" :key="row.name" class="queue-chart__row" :class="{ 'queue-chart__row--anna': row.isAnna }">
      <span>{{ row.name }}</span>
      <div class="queue-chart__track">
        <i class="queue-chart__wait" :style="row.wait" />
        <i v-if="row.run" class="queue-chart__run" :style="row.run" />
      </div>
    </div>
    <div class="queue-chart__axis"><span v-for="tick in TICKS" :key="tick" :style="{ left: percent(tick) }">{{ tick }}{{ tick % 20 ? '' : ' s' }}</span></div>
    <div class="queue-chart__over"><i :style="{ left: percent(at) }" /></div>
  </div>
</template>

<style scoped>
.queue-chart {
  --names: 122px;

  position: relative;
}

.queue-chart__row {
  display: grid;
  grid-template-columns: var(--names) minmax(0, 1fr);
  align-items: center;
  height: 28px;
  font-size: 12.5px;
  white-space: nowrap;
  color: var(--text-2);
}

.queue-chart__row--anna {
  font-weight: 600;
  color: theme('colors.hot.DEFAULT');
}

.queue-chart__track {
  position: relative;
  height: 13px;
  border-radius: 3px;
  background: var(--surface-2);
}

.queue-chart__track i {
  position: absolute;
  top: 0;
  height: 100%;
  border-radius: 2px;
}

.queue-chart__wait {
  background: repeating-linear-gradient(115deg, var(--line-strong) 0 2px, transparent 2px 6px);
}

.queue-chart__run {
  min-width: 3px;
  background: var(--link);
}

.queue-chart__row--anna .queue-chart__wait {
  background: repeating-linear-gradient(115deg, theme('colors.hot.DEFAULT') 0 2px, transparent 2px 6px);
}

.queue-chart__row--anna .queue-chart__run {
  background: var(--text);
}

.queue-chart__axis {
  position: relative;
  height: 20px;
  margin-left: var(--names);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 20px;
  color: var(--text-3);
}

.queue-chart__axis span {
  position: absolute;
  white-space: nowrap;
}

.queue-chart__over {
  position: absolute;
  inset: 0 0 20px var(--names);
  pointer-events: none;
}

.queue-chart__over i {
  position: absolute;
  inset: 0 auto 0 0;
  width: 1px;
  background: var(--text);
}

@media (max-width: 767px) {
  .queue-chart {
    --names: 112px;
  }

  .queue-chart__row {
    font-size: 12px;
  }
}
</style>
