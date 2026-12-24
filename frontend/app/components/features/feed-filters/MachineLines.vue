<script setup lang="ts">
import { MACHINES } from '~/data/feed-filters-demo'
import type { TeamEvent } from '~/shared/lib/feed-filters/filters'

// The hour of the shared server, drawn for this page (the app has no such
// view): a line per machine, a stroke per event. A click picks the machine.
const props = defineProps<{ events: TeamEvent[], shown: TeamEvent[], picked: string[] }>()
defineEmits<{ pick: [machine: string] }>()

// The strokes stay, only their colour changes.
const lines = MACHINES.map((name) => {
  const events = props.events.filter(e => (e.host ?? '') === name)
  return { name, strokes: events.map(e => ({ id: e.id, path: `M${(e.minute / 60 * 990 + 5).toFixed(1)} 6v16` })) }
})
const toneById = computed(() => new Map(props.shown.map(e => [e.id, e.level === 'error' ? 'error' : 'on'])))
</script>

<template>
  <div class="machine-lines">
    <div v-for="line in lines" :key="line.name" class="machine-lines__line">
      <button v-if="line.name" type="button" class="machine-lines__name" :aria-pressed="picked.includes(line.name)" @click="$emit('pick', line.name)">
        <span>{{ line.name }}</span><span>{{ line.strokes.length }}<span class="sr-only"> events</span></span>
      </button>
      <p v-else class="machine-lines__name"><span>no machine</span><span>{{ line.strokes.length }}<span class="sr-only"> events</span></span></p>
      <svg viewBox="0 0 1000 28" preserveAspectRatio="none" aria-hidden="true">
        <path v-for="stroke in line.strokes" :key="stroke.id" :d="stroke.path" :class="toneById.get(stroke.id)" />
      </svg>
    </div>
    <div class="machine-lines__hours" aria-hidden="true"><span>14:00</span><span>14:20</span><span>14:40</span><span>15:00</span></div>
  </div>
</template>

<style scoped>
.machine-lines__line {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr);
  gap: 14px;
  align-items: center;
}

.machine-lines__name {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  min-height: 28px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 6px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  text-align: left;
  color: var(--text-3);
}

button.machine-lines__name:hover {
  background: theme('colors.landing-elevated');
  color: var(--text);
}

.machine-lines__name[aria-pressed="true"] {
  border-color: transparent;
  background: var(--surface-2);
  box-shadow: inset 3px 0 0 var(--link);
  color: var(--text);
}

.machine-lines svg {
  display: block;
  width: 100%;
  height: 28px;
}

.machine-lines path {
  fill: none;
  stroke: var(--line-strong);
  stroke-opacity: 0.6;
  stroke-width: 2.5;
  vector-effect: non-scaling-stroke;
  transition: stroke 350ms;
}

.machine-lines path:is(.on, .error) {
  stroke-opacity: 1;
}

.machine-lines path.on {
  stroke: var(--link);
  stroke-width: 4;
}

.machine-lines path.error {
  stroke: theme('colors.err.DEFAULT');
  stroke-width: 5;
}

.machine-lines__hours {
  display: flex;
  justify-content: space-between;
  margin-left: 164px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  color: var(--text-3);
}

@media (max-width: 767px) {
  .machine-lines__line {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }

  .machine-lines__name {
    min-height: 44px;
    padding: 0 6px;
  }

  .machine-lines svg {
    height: 20px;
  }

  .machine-lines__hours {
    margin: 6px 0 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .machine-lines path {
    transition: none;
  }
}
</style>
