<script setup lang="ts">
import CronStatus from '~/components/features/cron-monitoring/CronStatus.vue'
import { MARGIN, MAX_RUNTIME, runVerdict, startLabel } from '~/shared/lib/cron/run-window'

// Late, missed or stuck: the visitor moves one run against the margin and the
// max runtime of its job.
const NEVER = 13
// Minutes from 02:00 to the right end of the drawing.
const SPAN = 46
const TICKS = [0, 10, 20, 30, 40]

const startValue = ref(3)
const length = ref(12)
const start = computed(() => (startValue.value === NEVER ? null : startValue.value))
const verdict = computed(() => runVerdict(start.value, length.value))

const percent = (minutes: number) => `${minutes / SPAN * 100}%`
const drawing = computed(() => {
  if (start.value === null) return null
  const { isStuck } = verdict.value
  const shown = isStuck ? MAX_RUNTIME : length.value
  return {
    left: percent(start.value),
    width: percent(shown),
    // A short bar has no room for words.
    text: shown < 10 ? '' : isStuck ? 'stuck' : `${length.value} min`,
    limitLabel: `calc(${percent(Math.max(start.value, MARGIN))} + 9px)`,
  }
})
const uid = useId()
</script>

<template>
  <div class="limits">
    <div>
      <div class="limits__range">
        <label :for="`${uid}-start`">The job starts at</label><output :for="`${uid}-start`">{{ startLabel(start) }}</output>
        <input :id="`${uid}-start`" v-model.number="startValue" type="range" min="0" :max="NEVER" :aria-valuetext="startLabel(start)">
      </div>
      <div class="limits__range">
        <label :for="`${uid}-length`">It runs for</label><output :for="`${uid}-length`">{{ length }} min</output>
        <input :id="`${uid}-length`" v-model.number="length" type="range" min="1" max="40" :aria-valuetext="`${length} minutes`" :disabled="start === null">
      </div>
      <div class="limits__verdict" aria-live="polite">
        <CronStatus :state="verdict.state" />
        <p>{{ verdict.text }}</p>
      </div>
    </div>
    <div class="limits__drawing" role="img" aria-label="The run on a time line from 02:00 to 02:46">
      <div class="limits__scale">
        <div v-for="tick in TICKS" :key="tick" class="limits__tick" :style="{ left: percent(tick) }"><span>{{ startLabel(tick) }}</span></div>
        <div class="limits__margin" :style="{ width: percent(MARGIN) }" />
        <div class="limits__due" />
        <span class="limits__label limits__label--due">due 02:00</span>
        <span class="limits__label limits__label--margin" :style="{ left: `calc(${percent(MARGIN)} + 9px)` }">margin {{ MARGIN }} min</span>
        <template v-if="drawing">
          <div class="limits__run" :class="{ 'limits__run--stuck': verdict.isStuck }" :style="{ left: drawing.left, width: drawing.width }">{{ drawing.text }}</div>
          <div class="limits__max" :style="{ left: drawing.left, width: percent(MAX_RUNTIME) }" />
          <span class="limits__label limits__label--max" :style="{ left: drawing.limitLabel }">max runtime {{ MAX_RUNTIME }} min</span>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.limits {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 48px;
  align-items: center;
}

.limits__range {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 600;
}

.limits__range output {
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
}

.limits__range input {
  width: 100%;
  height: 44px;
  margin: 0;
  appearance: none;
  background: none;
  cursor: pointer;
}

.limits__range input:disabled {
  opacity: 0.45;
  cursor: default;
}

.limits__range input::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 3px;
  background: theme('colors.landing-border-hover');
}

.limits__range input::-moz-range-track {
  height: 6px;
  border-radius: 3px;
  background: theme('colors.landing-border-hover');
}

.limits__range input::-webkit-slider-thumb {
  width: 24px;
  height: 24px;
  margin-top: -9px;
  appearance: none;
  border: 3px solid var(--section-ground);
  border-radius: 50%;
  background: theme('colors.accent.DEFAULT');
}

.limits__range input::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border: 3px solid var(--section-ground);
  border-radius: 50%;
  background: theme('colors.accent.DEFAULT');
}

.limits__range input:hover::-webkit-slider-thumb {
  background: theme('colors.accent.hover');
}

.limits__range input:focus-visible {
  border-radius: 8px;
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.limits__verdict {
  --icon-size: 20px;

  padding-top: 18px;
  border-top: 1px solid theme('colors.landing-border');
}

.limits__verdict :deep(.cron-status) {
  gap: 9px;
  font-size: 20px;
  font-weight: 700;
}

/* The longest answer: the sliders stay where they are. */
.limits__verdict p {
  min-height: 90px;
  margin-top: 6px;
  font-size: 15px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.limits__drawing {
  position: relative;
  height: 270px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.limits__scale {
  position: absolute;
  inset: 0 30px 0 34px;
}

.limits__tick {
  position: absolute;
  top: 0;
  bottom: 0;
  border-left: 1px solid var(--line);
}

.limits__tick span {
  position: absolute;
  bottom: 12px;
  transform: translateX(-50%);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.limits__margin {
  position: absolute;
  top: 58px;
  bottom: 44px;
  left: 0;
  border-right: 2px solid var(--cron-miss);
  background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--cron-miss) 30%, transparent) 0 6px, color-mix(in srgb, var(--cron-miss) 12%, transparent) 6px 12px);
}

.limits__due {
  position: absolute;
  top: 26px;
  bottom: 44px;
  left: 0;
  border-left: 2px solid var(--text);
}

.limits__label {
  position: absolute;
  font-size: 13.5px;
  line-height: 18px;
  white-space: nowrap;
}

.limits__label--due {
  top: 22px;
  left: 8px;
  font-weight: 600;
}

.limits__label--margin {
  top: 58px;
  color: var(--cron-miss);
}

.limits__label--max {
  top: 186px;
  color: var(--text-2);
}

.limits__run {
  position: absolute;
  top: 104px;
  display: flex;
  align-items: center;
  min-width: 6px;
  height: 46px;
  overflow: hidden;
  border-radius: 7px;
  background: var(--cron-ok);
  font-size: 14px;
  font-weight: 600;
  text-indent: 12px;
  white-space: nowrap;
  color: var(--ink-950);
}

.limits__run--stuck {
  background: var(--cron-err);
}

.limits__max {
  position: absolute;
  top: 166px;
  height: 14px;
  border: 2px solid var(--text-3);
  border-top: 0;
}

@media (max-width: 1279px) {
  .limits {
    grid-template-columns: 270px minmax(0, 1fr);
    gap: 32px;
  }

  .limits__verdict p {
    min-height: 113px;
  }
}

@media (max-width: 899px) {
  .limits {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .limits__drawing {
    height: 236px;
    margin: 0 -8px;
  }

  .limits__scale {
    inset: 0 22px 0 26px;
  }
}
</style>
