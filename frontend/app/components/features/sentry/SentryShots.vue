<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import AppShot from '~/components/features/page/AppShot.vue'

// Three real screens of 2.23.0 with the error of the page. A hidden screen is
// not loaded until it is chosen.
const SHOTS = [
  { value: 'error', label: 'The error', alt: 'The error page of Buggregator 2.23.0 with feedback and a stack trace', text: 'The feedback stands above the code. A click on a frame opens the file in your editor.' },
  { value: 'breadcrumbs', label: 'Breadcrumbs', alt: 'Breadcrumbs of the error: a query, an HTTP call and a log line', text: 'What the SDK noted before the error: queries, calls, log lines.' },
  { value: 'grouped', label: 'Grouped', alt: 'Errors grouped by type and message: PaymentTimeout with 14 events, TypeError and PDOException', text: '22 errors, three things to fix.' },
]
const shown = ref(SHOTS[0]!.value)
</script>

<template>
  <div class="shots">
    <SegmentedButtons v-model="shown" :options="SHOTS" label="View" />
    <!-- `hidden`, not v-show: over a constant list Vue does not update v-show. -->
    <figure v-for="shot in SHOTS" :key="shot.value" :hidden="shown !== shot.value">
      <AppShot
        :wide="{ src: `/features/sentry-${shot.value}.webp`, width: 1500, height: 938 }"
        :phone="{ src: `/features/sentry-${shot.value}-390.webp`, width: 780, height: 1560 }"
        :alt="shot.alt"
        address="127.0.0.1:8000/sentry"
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
