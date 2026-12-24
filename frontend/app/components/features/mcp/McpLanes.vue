<script setup lang="ts">
import McpLanesChart from '~/components/features/mcp/McpLanesChart.vue'
import { GAP_MS, type EvidenceId } from '~/data/mcp-demo'

// Checkout and payments side by side. Two drawings, one for a phone: CSS
// shows the one that fits, so the server needs no width.
defineProps<{ hasEvents: boolean, evidence: EvidenceId }>()

const label = `Checkout gave up after 5.05 seconds. Payments went on and captured the money at 6.26 seconds, ${(GAP_MS / 1000).toFixed(1)} seconds later.`
</script>

<template>
  <div role="img" :aria-label="hasEvents ? label : 'No events recorded'">
    <McpLanesChart :has-events="hasEvents" :evidence="evidence" class="lanes--wide" />
    <McpLanesChart :has-events="hasEvents" :evidence="evidence" is-narrow class="lanes--narrow" />
  </div>
</template>

<style scoped>
svg.lanes--narrow {
  display: none;
}

@media (max-width: 599px) {
  svg.lanes--wide {
    display: none;
  }

  svg.lanes--narrow {
    display: block;
  }
}
</style>
