<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// A part this mail does not have, and what that means.
defineProps<{ title: string, text: string }>()
</script>

<template>
  <div class="email-nothing">
    <FeatureIcon name="file" />
    <b>{{ title }}</b>
    <span>{{ text }}</span>
  </div>
</template>

<style scoped>
.email-nothing {
  --icon-size: 20px;

  display: grid;
  gap: 10px;
  place-content: center;
  justify-items: center;
  height: 100%;
  min-height: 240px;
  padding: 0 16px;
  border: 1px dashed theme('colors.landing-border-hover');
  border-radius: 12px;
  text-align: center;
  color: theme('colors.on-dark.secondary');
}

.email-nothing b {
  font-weight: 600;
  color: var(--text);
}
</style>
