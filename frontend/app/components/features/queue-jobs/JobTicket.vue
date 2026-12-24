<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { ANNA } from './queue-run'
import { JOBS } from './queue-story'

// One job in the line or at a worker; `progress` (0 to 1) draws its bar.
const props = defineProps<{ index: number, progress?: number }>()

const job = computed(() => JOBS[props.index]!)
const isAnna = computed(() => props.index === ANNA)
const icon = computed(() => {
  if (isAnna.value) return 'smtp'
  return props.index === 0 ? 'file' : 'layers'
})
</script>

<template>
  <div class="ticket" :class="{ 'ticket--anna': isAnna }">
    <FeatureIcon :name="icon" />
    <span class="ticket__text"><b>{{ job.name }}</b><small>{{ job.job }}</small></span>
    <span v-if="progress !== undefined" class="ticket__bar" aria-hidden="true"><i :style="{ width: `${progress * 100}%` }" /></span>
  </div>
</template>

<style scoped>
.ticket {
  --icon-size: 17px;

  position: relative;
  display: flex;
  gap: 9px;
  align-items: center;
  min-width: 0;
  height: 52px;
  padding: 0 11px;
  border-radius: 7px;
  background: #2a3548;
  color: #e5e7eb;
}

.ticket .feature-icon {
  color: #aab6c8;
}

.ticket__text {
  min-width: 0;
}

.ticket b,
.ticket small {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ticket b {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
}

.ticket small {
  font-family: "JetBrains Mono", monospace;
  font-size: 11.5px;
  line-height: 1.4;
  color: #b6c0cf;
}

.ticket__bar {
  position: absolute;
  inset: auto 0 0;
  height: 4px;
  overflow: hidden;
  border-radius: 0 0 7px 7px;
  background: rgba(255, 255, 255, 0.12);
}

.ticket__bar i {
  display: block;
  height: 100%;
  background: #60a5fa;
}

.ticket--anna {
  background: theme('colors.warn.DEFAULT');
  color: #1c1500;
}

.ticket--anna .feature-icon,
.ticket--anna small {
  color: #3d2f00;
}

.ticket--anna .ticket__bar i {
  background: #7a5a00;
}

@media (max-width: 767px) {
  .ticket {
    height: 44px;
    padding: 0 9px;
  }

  .ticket small {
    display: none;
  }
}
</style>
