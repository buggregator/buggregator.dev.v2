<script setup lang="ts">
import { filledBlocks, PLACES } from '~/shared/lib/webhooks/queue'

// Every place of the queue as a square: in work, waiting, free. Two shapes of
// one drawing, so the phone gets squares one can see. `.attr`: on an update Vue
// takes a changed width for a property, and that of a <rect> is read-only.
defineProps<{ working: number, waiting: number }>()

const SHAPES = [{ id: 'wide', columns: 86 }, { id: 'phone', columns: 43 }]
const uid = useId()
</script>

<template>
  <div class="queue-grid" role="img" :aria-label="`A drawing of the ${PLACES.toLocaleString('en-US')} places of this queue`">
    <svg v-for="{ id, columns } in SHAPES" :key="id" :class="`queue-grid__${id}`" :viewBox="`0 0 ${columns} ${PLACES / columns}`" aria-hidden="true">
      <defs>
        <pattern :id="`${uid}-${id}-square`" width="1" height="1" patternUnits="userSpaceOnUse"><rect x="0.1" y="0.1" width="0.8" height="0.8" fill="#fff" /></pattern>
        <mask :id="`${uid}-${id}`"><rect :width="columns" :height="PLACES / columns" :fill="`url(#${uid}-${id}-square)`" /></mask>
      </defs>
      <g :mask="`url(#${uid}-${id})`">
        <rect :width="columns" :height="PLACES / columns" fill="var(--surface-2)" />
        <rect v-for="(block, i) in filledBlocks(working + waiting, columns)" :key="i" :x="block.x" :y="block.y" :width.attr="block.width" :height.attr="block.height" fill="var(--link)" />
        <rect :width.attr="working" height="1" fill="var(--accent)" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.queue-grid svg {
  display: block;
  width: 100%;
  height: auto;
}

.queue-grid__phone {
  display: none !important;
}

@media (max-width: 639px) {
  .queue-grid__wide {
    display: none !important;
  }

  .queue-grid__phone {
    display: block !important;
  }
}
</style>
