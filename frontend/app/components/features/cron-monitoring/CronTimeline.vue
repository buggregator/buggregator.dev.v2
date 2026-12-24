<script setup lang="ts">
import CronRunBars from '~/components/features/cron-monitoring/CronRunBars.vue'
import CronStatus from '~/components/features/cron-monitoring/CronStatus.vue'
import { CRON_JOBS } from '~/data/cron-demo'
import { clockOf, jobStatus, needsAttention, NIGHT_LENGTH, type CronJob, type CronRun } from '~/shared/lib/cron/night'

// The night as a table of lines: a job, its runs, its status. The clock is a
// real range input over the hours, so the arrow keys move it.
const props = defineProps<{ now: number, chosen: CronRun | null }>()
const emit = defineEmits<{ move: [minute: number], pick: [job: CronJob, minute: number], pickLast: [job: CronJob] }>()

const HOURS = Array.from({ length: NIGHT_LENGTH / 60 }, (_, i) => ({ clock: clockOf(i * 60), left: `${i * 6000 / NIGHT_LENGTH}%` }))

const rows = computed(() => CRON_JOBS.map((job) => {
  const { state, note } = jobStatus(job, props.now)
  return { job, state, note, isBad: needsAttention(state) }
}))

function onLineClick(event: MouseEvent, job: CronJob) {
  const { left, width } = (event.currentTarget as HTMLElement).getBoundingClientRect()
  emit('pick', job, (event.clientX - left) / width * NIGHT_LENGTH)
}
</script>

<template>
  <div class="timeline" :style="{ '--now': now / NIGHT_LENGTH }">
    <div class="timeline__sky" />
    <div class="timeline__hours" aria-hidden="true">
      <span v-for="hour in HOURS" :key="hour.clock" :style="{ left: hour.left }">{{ hour.clock }}</span>
    </div>
    <template v-for="({ job, state, note, isBad }, i) in rows" :key="job.name">
      <div class="timeline__job" :style="{ '--row': i }">
        <button type="button" @click="emit('pickLast', job)">{{ job.name }}</button>
        <span>{{ job.schedule }}</span>
      </div>
      <div class="timeline__line" :style="{ '--row': i }" @click="onLineClick($event, job)">
        <CronRunBars :runs="job.runs" :now="now" :chosen="chosen" />
      </div>
      <div class="timeline__status" :class="{ [`timeline__status--${state}`]: isBad }" :style="{ '--row': i }">
        <CronStatus :state="state" />
        <span>{{ note }}</span>
      </div>
    </template>
    <input
      class="timeline__drag"
      type="range"
      min="0"
      :max="NIGHT_LENGTH"
      step="1"
      :value="Math.floor(now)"
      aria-label="Time of the night"
      :aria-valuetext="clockOf(now)"
      @input="emit('move', Number(($event.target as HTMLInputElement).value))"
    >
    <div class="timeline__now" aria-hidden="true" />
    <div class="timeline__clock" aria-hidden="true">{{ clockOf(now) }}</div>
  </div>
</template>

<style scoped>
.timeline {
  --job: 206px;
  --status: 206px;
  --x: calc(var(--job) + (100% - var(--job) - var(--status)) * var(--now));

  position: relative;
  display: grid;
  grid-template-columns: var(--job) minmax(0, 1fr) var(--status);
}

.timeline__sky {
  position: absolute;
  inset: 0 var(--status) 0 var(--job);
  background: linear-gradient(90deg, var(--blue-950) 0, var(--code-bg) 24%, var(--code-bg) 46%, var(--blue-950) 66%, var(--blue-800) 84%, var(--blue-600) 100%);
}

.timeline__sky::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 0, rgb(9 11 16 / 0.72) 62px);
}

.timeline__hours {
  position: relative;
  grid-row: 1;
  grid-column: 2;
  height: 56px;
}

.timeline__hours span {
  position: absolute;
  top: 33px;
  transform: translateX(-50%);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-2);
}

.timeline__hours span:first-child {
  margin-left: 6px;
  transform: none;
}

.timeline__job,
.timeline__status {
  position: relative;
  z-index: 1;
  grid-row: calc(var(--row) + 2);
  display: grid;
  align-content: center;
  min-width: 0;
  min-height: 54px;
  padding: 9px 18px;
  border-top: 1px solid var(--line);
  background: theme('colors.landing-surface');
}

.timeline__job { grid-column: 1; }
.timeline__status { grid-column: 3; }

.timeline__job button {
  justify-self: start;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
  color: var(--text);
}

/* The whole cell is the target. */
.timeline__job button::after {
  content: "";
  position: absolute;
  inset: 0;
}

.timeline__job:hover {
  background: theme('colors.landing-elevated');
}

.timeline__job button:focus-visible {
  outline: 0;
}

.timeline__job button:focus-visible::after {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.timeline__job span,
.timeline__status span:not(.feature-icon) {
  font-size: 13px;
  line-height: 1.4;
  color: theme('colors.on-dark.secondary');
}

.timeline__status :deep(.cron-status) {
  font-size: 14px;
}

.timeline__status--missed { background: var(--warn-bg); }
.timeline__status--failed,
.timeline__status--timeout { background: var(--err-bg); }

.timeline__status:is(.timeline__status--missed, .timeline__status--failed, .timeline__status--timeout) span:not(.feature-icon) {
  color: var(--text-2);
}

.timeline__line {
  position: relative;
  grid-row: calc(var(--row) + 2);
  grid-column: 2;
  border-top: 1px solid var(--line);
  touch-action: pan-y;
  cursor: pointer;
}

/* The thumb is as wide as the overhang on both sides, so it is always under
   the clock. */
.timeline__drag {
  position: absolute;
  z-index: 7;
  top: 0;
  right: calc(var(--status) - 12px);
  left: calc(var(--job) - 12px);
  height: 56px;
  margin: 0;
  appearance: none;
  background: none;
  opacity: 0;
  cursor: ew-resize;
}

.timeline__drag::-webkit-slider-thumb {
  appearance: none;
  width: 24px;
  height: 56px;
}

.timeline__drag::-moz-range-thumb {
  width: 24px;
  height: 56px;
  border: 0;
}

.timeline__now {
  position: absolute;
  z-index: 5;
  top: 30px;
  bottom: 0;
  left: var(--x);
  width: 2px;
  margin-left: -1px;
  background: #fff;
  pointer-events: none;
}

.timeline__now::before {
  content: "";
  position: absolute;
  top: -1px;
  left: -7px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.22);
}

.timeline__drag:focus-visible + .timeline__now::before {
  box-shadow: 0 0 0 3px var(--code-bg), 0 0 0 6px theme('colors.accent.DEFAULT');
}

.timeline__clock {
  position: absolute;
  z-index: 6;
  top: 4px;
  left: clamp(34px, var(--x), 100% - 34px);
  padding: 0 9px;
  transform: translateX(-50%);
  border-radius: 7px;
  background: #fff;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 600;
  line-height: 26px;
  color: var(--ink-950);
  pointer-events: none;
}

@media (max-width: 1279px) {
  .timeline {
    --job: 176px;
    --status: 176px;
  }

  .timeline__hours span:nth-child(even) {
    display: none;
  }

  .timeline__job,
  .timeline__status {
    padding: 9px 12px;
  }
}

/* The name and the status share a line, the runs are under them. */
@media (max-width: 767px) {
  .timeline {
    --job: 14px;
    --status: 14px;
  }

  .timeline__sky::after {
    background: linear-gradient(180deg, transparent 0, rgb(9 11 16 / 0.8) 62px);
  }

  .timeline__job,
  .timeline__status {
    grid-row: calc(var(--row) * 2 + 2);
    grid-column: 1 / -1;
    align-content: start;
    min-height: 44px;
    background: none;
  }

  .timeline__job {
    padding: 9px 12px 0;
    border-color: var(--line);
  }

  .timeline__job:hover {
    background: none;
  }

  .timeline__job span,
  .timeline__status > span {
    display: none;
  }

  .timeline__status {
    z-index: 6;
    justify-self: end;
    margin-top: 1px;
    padding: 8px 10px 0;
    border: 0;
    pointer-events: none;
  }

  .timeline__status :deep(.cron-status) {
    padding: 0 5px;
    border-radius: 4px;
    background: var(--code-bg);
    font-size: 13.5px;
    line-height: 20px;
  }

  .timeline__line {
    grid-row: calc(var(--row) * 2 + 3);
    height: 32px;
    border: 0;
  }

  .timeline__now {
    opacity: 0.75;
  }
}
</style>
