<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { CRON_STATES, type CronState } from '~/shared/lib/cron/night'

// A status as the app shows it: icon, word and colour (the page sets the
// colours, --cron-*). `label`: other words with the same mark.
defineProps<{ state: CronState, label?: string }>()
</script>

<template>
  <b class="cron-status" :class="`cron-status--${CRON_STATES[state].tone}`">
    <FeatureIcon :name="CRON_STATES[state].icon" />{{ label ?? CRON_STATES[state].label }}
  </b>
</template>

<style scoped>
.cron-status {
  display: flex;
  gap: 7px;
  align-items: center;
  font-weight: 600;
}

.cron-status--ok { color: var(--cron-ok); }
.cron-status--err { color: var(--cron-err); }
.cron-status--miss { color: var(--cron-miss); }
.cron-status--run { color: var(--cron-run); }
.cron-status--wait { color: var(--cron-wait); }
</style>
