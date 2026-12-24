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
  background: var(--surface-2);
  color: var(--code-text);
}

.ticket .feature-icon {
  color: var(--text-3);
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
  color: var(--text-3);
}

.ticket__bar {
  position: absolute;
  inset: auto 0 0;
  height: 4px;
  overflow: hidden;
  border-radius: 0 0 7px 7px;
  background: var(--line);
}

.ticket__bar i {
  display: block;
  height: 100%;
  background: var(--link);
}

.ticket--anna {
  background: var(--accent);
  color: var(--on-accent);
}

.ticket--anna .feature-icon,
.ticket--anna small {
  color: var(--on-accent);
}

.ticket--anna .ticket__bar i {
  background: var(--on-accent);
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
