<script setup lang="ts">
import type { RouteWires } from '~/components/features/webhooks/useBoardWires'
import type { Flight } from '~/components/features/webhooks/useDelivery'
import { pointOn, wirePath } from '~/shared/lib/webhooks/wire'

// The wires of the board and the event that runs along them. Decoration: the
// cards say the same in words.
const props = defineProps<{
  wires: RouteWires[]
  // Which webhooks take the event, and whether its receiver fails.
  taken: boolean[]
  broken: boolean[]
  flight: Flight | null
}>()

const dots = computed(() => {
  const { flight } = props
  if (!flight) return []
  return props.wires.filter((_, i) => props.taken[i]).map(wire => pointOn(wire[flight.leg], flight.part))
})
</script>

<template>
  <svg class="wires" aria-hidden="true">
    <g v-for="(wire, i) in wires" :key="i" :class="{ 'wires__route--on': taken[i] }">
      <path :d="wirePath(wire.event)" />
      <path :d="wirePath(wire.route)" :class="{ 'wires__broken': broken[i] }" />
    </g>
    <circle v-for="(dot, i) in dots" :key="`dot-${i}`" r="6" :cx="dot.x" :cy="dot.y" />
  </svg>
</template>

<style scoped>
.wires {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.wires path {
  fill: none;
  stroke: var(--line);
  stroke-width: 2;
  stroke-dasharray: 2 7;
}

.wires__route--on path {
  stroke: theme('colors.accent.DEFAULT');
  stroke-dasharray: none;
}

.wires__route--on .wires__broken {
  stroke: theme('colors.err.DEFAULT');
  stroke-dasharray: 5 6;
}

.wires circle {
  fill: var(--text);
  stroke: theme('colors.accent.DEFAULT');
  stroke-width: 4;
}

@media (max-width: 999px) {
  .wires {
    display: none;
  }
}
</style>
