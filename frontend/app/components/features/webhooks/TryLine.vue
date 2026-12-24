<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { Try } from '~/shared/lib/webhooks/delivery'

// The tries of one event on a line of seconds, up to `second`.
const props = defineProps<{ tries: Try[], ticks: number[], second: number }>()

const length = computed(() => props.ticks.at(-1)!)
const percent = (seconds: number) => `${(seconds / length.value) * 100}%`
const label = (t: Try) => (t.answer === 'silent' ? `${t.end - t.start} s` : String(t.answer))
const started = computed(() => props.tries.filter(t => t.start <= props.second).map(t => ({
  ...t,
  isOver: t.end <= props.second,
  width: percent(Math.min(props.second, t.end) - t.start),
})))
const summary = computed(() => started.value.map((t, i) => `Try ${i + 1} at ${t.start} s: ${t.answer === 'silent' ? 'no answer in 10 s' : t.answer}`).join('. ') || 'No tries')
</script>

<template>
  <div class="try-line" role="img" :aria-label="summary">
    <div class="try-line__axis" />
    <div class="try-line__now" :style="{ width: percent(Math.max(0, second)) }" />
    <template v-for="t in started" :key="t.start">
      <span class="try-line__try" :class="t.isOver && (t.isDelivered ? 'try-line__try--good' : 'try-line__try--bad')" :style="{ left: percent(t.start), width: `calc(${t.width} + 22px)` }">
        <FeatureIcon v-if="t.isOver" :name="t.isDelivered ? 'check' : 'times'" />
      </span>
      <span v-if="t.isOver" class="try-line__answer" :class="t.isDelivered ? 'try-line__answer--good' : 'try-line__answer--bad'" :style="{ left: percent((t.start + t.end) / 2) }">{{ label(t) }}</span>
    </template>
    <span v-for="tick in ticks" :key="tick" class="try-line__tick" :style="{ left: percent(tick) }">{{ tick }} s</span>
  </div>
</template>

<style scoped>
.try-line {
  position: relative;
  height: 62px;
  margin: 2px 8px 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 1.5;
}

.try-line__axis,
.try-line__now {
  position: absolute;
  top: 27px;
  left: 0;
  height: 2px;
}

.try-line__axis { right: 0; background: theme('colors.landing-border-hover'); }
.try-line__now { background: theme('colors.accent.DEFAULT'); }

.try-line__try {
  --icon-size: 13px;

  position: absolute;
  top: 17px;
  display: grid;
  place-items: center;
  height: 22px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 11px;
  background: theme('colors.landing-elevated');
  transform: translateX(-11px);
}

.try-line__try :deep(svg) { stroke-width: 3; }
.try-line__try--bad { border-color: theme('colors.err.DEFAULT'); background: var(--err-bg); color: var(--err); }
.try-line__try--good { border-color: theme('colors.ok.DEFAULT'); background: var(--ok-bg); color: var(--ok); }

.try-line__answer,
.try-line__tick {
  position: absolute;
  white-space: nowrap;
  transform: translateX(-50%);
}

.try-line__answer { top: -3px; font-weight: 500; }
.try-line__answer--good { color: theme('colors.ok.DEFAULT'); }
.try-line__answer--bad { color: theme('colors.err.DEFAULT'); }
.try-line__tick { top: 44px; color: theme('colors.on-dark.secondary'); }

@media (max-width: 767px) {
  .try-line {
    margin-right: 16px;
  }
}
</style>
