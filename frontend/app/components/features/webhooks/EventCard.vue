<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { WebhookEvent } from '~/data/webhooks-demo'

defineProps<{ event: WebhookEvent }>()
</script>

<template>
  <div class="event-card" aria-live="polite">
    <p class="event-card__type" :style="{ color: event.color }"><FeatureIcon :name="event.icon" />{{ event.type }}</p>
    <h2 class="event-card__title">{{ event.title }}</h2>
    <p class="event-card__text">{{ event.text }}</p>
    <dl class="event-card__facts">
      <template v-for="(value, name) in event.facts" :key="name"><dt>{{ name }}</dt><dd>{{ value }}</dd></template>
    </dl>
  </div>
</template>

<style scoped>
.event-card {
  position: relative;
  padding: 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  background: var(--surface);
}

.event-card__type {
  --icon-size: 20px;

  display: flex;
  gap: 8px;
  align-items: center;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
}

.event-card__title {
  margin: 10px 0 4px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.event-card__text {
  font-size: 13px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.event-card__facts {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 3px 12px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid theme('colors.landing-border');
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 1.5;
}

.event-card__facts dt {
  color: theme('colors.on-dark.secondary');
}

.event-card__facts dd {
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}
</style>
