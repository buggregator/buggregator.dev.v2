<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'

// Three real runs in 2.23.0. A hidden screen is not loaded until it is chosen.
const SHOTS = [
  { value: 'out-of-memory', label: 'Out of memory', alt: 'A failed command in Inspector, Buggregator 2.23.0', text: '50 000 orders with get(). The query is short; the run ends at 125.22 MB.' },
  { value: 'in-parts', label: 'In parts', alt: 'A command with 51 queries in Inspector, Buggregator 2.23.0', text: 'The same 50 000 orders with chunkById(): 51 short queries, 28.74 MB.' },
  { value: 'request', label: 'A request', alt: 'A web request in Inspector, Buggregator 2.23.0', text: 'A web request has its address, its headers and the segment you named.' },
]
const shown = ref(SHOTS[0]!.value)
</script>

<template>
  <div class="inspector-shots">
    <SegmentedButtons v-model="shown" :options="SHOTS" label="Run" />
    <figure v-for="shot in SHOTS" :key="shot.value" :hidden="shown !== shot.value">
      <AppShot
        :wide="{ src: `/features/inspector-${shot.value}.webp`, width: 2000, height: 1125 }"
        :phone="{ src: `/features/inspector-${shot.value}-390.webp`, width: 780, height: 1560 }"
        :alt="shot.alt"
        address="127.0.0.1:8000/inspector"
      />
      <figcaption>{{ shot.text }}</figcaption>
    </figure>
  </div>
</template>

<style scoped>
.inspector-shots figure {
  margin: 16px 0 0;
}

.inspector-shots figcaption {
  max-width: 52em;
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}
</style>
