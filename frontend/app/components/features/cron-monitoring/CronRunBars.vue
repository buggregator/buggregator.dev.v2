<script setup lang="ts">
import { NIGHT_LENGTH, runState, startOf, type CronRun } from '~/shared/lib/cron/night'

// The runs of one job on its line of the night, up to `now`. A picture: the
// status beside it and the text under the night say the same.
const props = defineProps<{ runs: CronRun[], now: number, chosen: CronRun | null }>()

const percent = (minute: number) => `${minute / NIGHT_LENGTH * 100}%`

const marks = computed(() => props.runs.map((run) => {
  const state = runState(run, props.now)
  const start = startOf(run)
  const end = Math.max(start, Math.min(run.end, props.now))
  const late = start - run.due
  const isBar = state !== null && state !== 'due' && state !== 'missed'
  return {
    run,
    state,
    // Where the run was expected, until it comes; a late one keeps it.
    hasSlot: !isBar || late > 0,
    due: percent(run.due),
    bar: { left: percent(start), width: percent(end - start) },
    late: isBar && late > 0 ? { text: `${late} min late`, left: `calc(${percent(Math.max(end, start + 6))} + 8px)` } : null,
    isBar,
    end: percent(run.end),
  }
}))
</script>

<template>
  <div class="run-bars" aria-hidden="true">
    <template v-for="mark in marks" :key="mark.run.due">
      <template v-if="mark.state === 'missed'">
        <i class="run-bars__missed" :class="{ 'run-bars--chosen': mark.run === chosen }" :style="{ left: mark.due }" />
        <em class="run-bars__label" :style="{ left: `calc(${mark.due} + 27px)` }">never started</em>
      </template>
      <template v-else>
        <i v-if="mark.hasSlot" class="run-bars__slot" :style="{ left: mark.due }" />
        <i
          v-if="mark.isBar"
          class="run-bars__run"
          :class="[`run-bars__run--${mark.state}`, { 'run-bars--chosen': mark.run === chosen }]"
          :style="mark.bar"
        />
        <em v-if="mark.state === 'timeout'" class="run-bars__label" :style="{ left: `calc(${mark.end} + 8px)` }">never finished</em>
        <em v-if="mark.late" class="run-bars__label" :style="{ left: mark.late.left }">{{ mark.late.text }}</em>
      </template>
    </template>
  </div>
</template>

<style scoped>
.run-bars {
  position: absolute;
  inset: 0;
}

.run-bars i {
  position: absolute;
  top: 50%;
}

.run-bars__run {
  min-width: 7px;
  height: 24px;
  margin-top: -12px;
  border-radius: 4px;
}

.run-bars__run--ok { background: var(--cron-ok); }
.run-bars__run--failed { background: var(--cron-err); }
.run-bars__run--running { background: var(--cron-run); }
.run-bars__run--timeout { background: repeating-linear-gradient(135deg, var(--cron-err) 0 5px, var(--err-line) 5px 10px); }

.run-bars__missed {
  width: 22px;
  height: 24px;
  margin: -12px 0 0 -3px;
  border: 2px dashed var(--cron-miss);
  border-radius: 4px;
  background: var(--warn-bg);
}

.run-bars__slot {
  width: 2px;
  height: 12px;
  margin-top: -6px;
  border-radius: 1px;
  background: var(--text-3);
  opacity: 0.75;
}

.run-bars--chosen {
  outline: 2px solid var(--text);
  outline-offset: 3px;
}

.run-bars__label {
  position: absolute;
  z-index: 2;
  top: 50%;
  margin-top: -10px;
  padding: 0 6px;
  border-radius: 4px;
  background: rgb(9 11 16 / 0.86);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-style: normal;
  font-weight: 500;
  line-height: 20px;
  white-space: nowrap;
  color: var(--text);
}

@media (max-width: 767px) {
  .run-bars__run {
    min-width: 5px;
    height: 20px;
    margin-top: -10px;
  }

  .run-bars__missed {
    width: 16px;
    height: 20px;
    margin-top: -10px;
  }

  .run-bars__label {
    display: none;
  }
}
</style>
