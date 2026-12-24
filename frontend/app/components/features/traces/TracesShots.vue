<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'

// Five real screens of 2.23.0 with the checkout of the page. A hidden screen
// is not loaded until it is chosen.
const SHOTS = [
  { value: 'list', label: 'The list', alt: 'The Traces list of Buggregator 2.23.0', text: 'Traces of the Sentry SDK and OpenTelemetry in one table. A click on Duration puts the slowest first.' },
  { value: 'waterfall', label: 'Waterfall', alt: 'Waterfall of POST /api/checkout', text: 'What ran when. The dashed line is the moment the answer was sent.' },
  { value: 'call-graph', label: 'Call graph', alt: 'Call graph of POST /api/checkout', text: 'Who called whom, grouped by service. The line on top names the service that kept working.' },
  { value: 'sequence', label: 'Sequence', alt: 'Sequence of calls of POST /api/checkout', text: 'Calls and answers in order, databases and outside APIs included.' },
  { value: 'flame-graph', label: 'Flame graph', alt: 'Flame graph of POST /api/checkout', text: 'Width is time. On the right, self time by service and by operation.' },
]
const shown = ref(SHOTS[0]!.value)
</script>

<template>
  <div class="shots">
    <SegmentedButtons v-model="shown" :options="SHOTS" label="View" />
    <figure v-for="shot in SHOTS" :key="shot.value" :hidden="shown !== shot.value">
      <AppShot
        :wide="{ src: `/features/traces-${shot.value}.webp`, width: 1500, height: 938 }"
        :phone="{ src: `/features/traces-${shot.value}-390.webp`, width: 780, height: 1560 }"
        :alt="shot.alt"
        address="127.0.0.1:8000/traces"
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
