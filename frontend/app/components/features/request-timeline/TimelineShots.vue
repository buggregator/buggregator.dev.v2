<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'

// Three real screens of 2.23.0 with the requests of the page. A hidden screen
// is not loaded until it is chosen.
const SHOTS = [
  { value: 'n-plus-one', label: 'The N+1', address: 'traces', alt: 'Request timeline of GET /admin/orders with an N+1 hint', text: '20 equal queries are one block. The hint names the line; “Show the queries” selects them.' },
  { value: 'payment', label: 'The failed payment', address: 'traces', alt: 'Request timeline of POST /api/checkout', text: 'Three services, ten logs, an error, a mail and a job of one request.' },
  { value: 'inspector', label: 'Inspector', address: 'inspector', alt: 'Inspector transaction GET /admin/orders', text: 'Duration, result and peak memory, then every segment.' },
]
const shown = ref(SHOTS[0]!.value)
</script>

<template>
  <div class="shots">
    <SegmentedButtons v-model="shown" :options="SHOTS" label="View" />
    <figure v-for="shot in SHOTS" :key="shot.value" :hidden="shown !== shot.value">
      <AppShot
        :wide="{ src: `/features/request-timeline-${shot.value}.webp`, width: 2000, height: 1250 }"
        :phone="{ src: `/features/request-timeline-${shot.value}-390.webp`, width: 780, height: 1560 }"
        :alt="shot.alt"
        :address="`127.0.0.1:8000/${shot.address}`"
      />
      <figcaption>{{ shot.text }}</figcaption>
    </figure>
  </div>
</template>

<style scoped>
.shots figure {
  margin: 16px 0 0;
}

.shots figcaption {
  max-width: 52em;
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}
</style>
