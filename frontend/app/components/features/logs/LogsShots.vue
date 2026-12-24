<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'

// Three real screens of 2.23.0 with the lines of the page. A hidden screen is
// not loaded until it is chosen.
const SHOTS = [
  { value: 'stream', label: 'The stream', alt: 'The Logs screen of Buggregator 2.23.0', text: 'New lines appear as they come. Press p to hold the list still.' },
  { value: 'search', label: 'A search', alt: 'Logs filtered by the word captured', text: 'The address keeps the search: send it to a colleague.' },
  { value: 'request', label: 'One request', alt: 'All log lines of one request', text: 'Ten lines with one trace id, one of them open. “trace →” leads to the request itself.' },
]
const shown = ref(SHOTS[0]!.value)
</script>

<template>
  <div class="shots">
    <SegmentedButtons v-model="shown" :options="SHOTS" label="View" />
    <figure v-for="shot in SHOTS" :key="shot.value" :hidden="shown !== shot.value">
      <AppShot
        :wide="{ src: `/features/logs-${shot.value}.webp`, width: 1500, height: 938 }"
        :phone="{ src: `/features/logs-${shot.value}-390.webp`, width: 780, height: 1560 }"
        :alt="shot.alt"
        address="127.0.0.1:8000/logs"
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
