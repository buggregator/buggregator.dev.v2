<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// The other end of a webhook. The slot says what it did with the event.
defineProps<{ icon: string, name: string, answer?: string }>()
</script>

<template>
  <div class="receiver">
    <h3 class="receiver__name"><FeatureIcon :svg="icon" />{{ name }}<span class="receiver__answer">{{ answer }}</span></h3>
    <slot />
  </div>
</template>

<style scoped>
.receiver {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 84px;
  padding: 12px 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  background: var(--surface);
}

.receiver__name {
  --icon-size: 20px;

  display: flex;
  gap: 9px;
  align-items: center;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.6;
}

.receiver__name :deep(.feature-icon) {
  color: theme('colors.on-dark.secondary');
}

.receiver__answer {
  margin-left: auto;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.on-dark.secondary');
}

.receiver :slotted(p) {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.receiver :slotted(p) b {
  font-weight: 500;
  color: var(--text);
}

@media (max-width: 999px) {
  .receiver {
    min-height: 0;
    border-top: 0;
    border-radius: 0 0 12px 12px;
  }
}
</style>
