<script setup lang="ts">
import { axisMarks, percent, type Lane, type LaneBar } from './lanes'

// Lanes of one request under a common scale, as on the Request tab of the app.
// With `isPickable` a click takes a bar; the keyboard has the list of the same
// items under the lanes, so the bars are out of the Tab order.
const props = defineProps<{
  lanes: Lane[]
  endMs: number
  selectedId?: string
  isPickable?: boolean
}>()
const emit = defineEmits<{ pick: [id: string] }>()

const marks = computed(() => axisMarks(props.endMs))

const look = (lane: Lane, bar: LaneBar) => [bar.tone && `bar--${bar.tone}`, { 'bar--dot': !bar.durationMs, 'bar--request': lane.name === 'Request' }]
const place = (bar: LaneBar) => ({
  left: percent(bar.startMs, props.endMs),
  width: bar.durationMs ? percent(bar.durationMs, props.endMs) : undefined,
})
</script>

<template>
  <div class="lanes" :class="{ 'lanes--pickable': isPickable }">
    <div class="lanes__row lanes__row--axis" aria-hidden="true">
      <span /><span />
      <div><span v-for="mark in marks" :key="mark.left" :style="{ left: mark.left }">{{ mark.label }}</span></div>
    </div>
    <div v-for="lane in lanes" :key="lane.name" class="lanes__row">
      <span>{{ lane.name }}</span>
      <b>{{ lane.count ?? lane.bars.length }}</b>
      <div class="lanes__track">
        <template v-for="bar in lane.bars" :key="bar.id">
          <button
            v-if="isPickable"
            type="button"
            tabindex="-1"
            class="bar bar--pickable"
            :class="look(lane, bar)"
            :style="place(bar)"
            :aria-pressed="bar.id === selectedId"
            :aria-label="bar.text ? undefined : bar.title"
            @click="emit('pick', bar.id)"
          >{{ bar.text }}</button>
          <span v-else class="bar" :class="look(lane, bar)" :style="place(bar)" aria-hidden="true">{{ bar.text }}</span>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lanes {
  padding: 10px 20px 8px;
}

.lanes__row {
  display: grid;
  grid-template-columns: 78px 34px minmax(0, 1fr);
  gap: 8px;
  align-items: center;
  height: var(--lane-height, 28px);
  font-size: 13px;
  color: var(--text-2);
}

.lanes__row b {
  font-family: "JetBrains Mono", monospace;
  font-weight: 400;
  text-align: right;
  color: var(--text-3);
}

.lanes__row--axis {
  height: 22px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  color: var(--text-3);
}

.lanes__row--axis div {
  position: relative;
  height: 100%;
}

.lanes__row--axis div span {
  position: absolute;
  white-space: nowrap;
  transform: translateX(-50%);
}

.lanes__row--axis div span:first-child { transform: none; }
.lanes__row--axis div span:last-child { transform: translateX(-100%); }

.lanes__track {
  position: relative;
  height: 18px;
  border-radius: 3px;
  background: var(--surface-2);
}

.bar {
  position: absolute;
  top: 0;
  min-width: 4px;
  height: 18px;
  padding: 0;
  border-radius: 3px;
  background: var(--ink-400);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  text-align: center;
  white-space: nowrap;
  color: var(--on-accent);
  transition: left 250ms ease, width 250ms ease;
}

/* A narrow bar is still easy to hit. */
.bar--pickable::after {
  content: "";
  position: absolute;
  inset: -5px -4px;
}

.bar--pickable:hover { background: var(--ink-200); }
.bar--repeat { background: var(--accent); }
.bar--repeat:hover { background: var(--orange-300); }
.bar--failed { background: theme('colors.err.DEFAULT'); }
.bar--warning { background: theme('colors.warn.DEFAULT'); }

.bar[aria-pressed="true"] {
  outline: 2px solid var(--text);
  outline-offset: 1px;
}

.bar--request {
  overflow: hidden;
  padding-left: 8px;
  text-align: left;
}

.bar--dot {
  top: 3.5px;
  width: 11px;
  min-width: 0;
  height: 11px;
  margin-left: -5px;
  border-radius: 2px;
  transform: rotate(45deg);
}

.bar--added {
  background: theme('colors.accent.DEFAULT');
  animation: bar-added 400ms both;
}

@keyframes bar-added {
  from {
    opacity: 0;
    transform: rotate(45deg) scale(3);
  }
}

@media (max-width: 639px) {
  .lanes {
    padding-right: 14px;
    padding-left: 14px;
  }

  .lanes__row {
    grid-template-columns: 62px 26px minmax(0, 1fr);
    gap: 6px;
    font-size: 12.5px;
  }

  /* Five marks do not fit: the ends and the middle stay. */
  .lanes__row--axis div span:nth-child(even) {
    display: none;
  }

}

/* A finger gets the whole height of a lane. */
@media (max-width: 767px) {
  .lanes--pickable {
    --lane-height: 44px;
  }

  /* Under the bars: a bar never loses its own place to a neighbour. */
  .lanes__track {
    isolation: isolate;
  }

  .bar--pickable::after {
    z-index: -1;
    inset: -13px -4px;
  }

  .bar--pickable.bar--request {
    overflow: visible;
  }

  .bar--dot::after {
    inset: -17px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bar {
    transition: none;
    animation: none;
  }
}
</style>
