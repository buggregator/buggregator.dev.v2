<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { WEBHOOK_ICONS } from '~/components/features/webhooks/webhook-icons'
import type { WebhookRoute } from '~/data/webhooks-demo'

// One webhook of buggregator.yaml, and whether it takes the event.
const props = defineProps<{ route: WebhookRoute, isTaken: boolean }>()
const event = computed(() => (props.route.event === '*' ? '"*"' : props.route.event))
</script>

<template>
  <div class="route-card" :class="isTaken ? 'route-card--taken' : 'route-card--missed'">
    <pre class="route-card__yaml">- <i>event</i>: <mark>{{ event }}</mark>
  <i>url</i>: <b>{{ route.url }}</b><template v-if="route.headers">
  <i>headers</i>:<template v-for="(value, name) in route.headers" :key="name">
    {{ name }}: <b>{{ value }}</b></template></template></pre>
    <p class="route-card__verdict">
      <FeatureIcon v-if="isTaken" name="check" /><FeatureIcon v-else :svg="WEBHOOK_ICONS.minus" />{{ isTaken ? 'Takes this event' : 'Not its type' }}
    </p>
  </div>
</template>

<style scoped>
.route-card {
  position: relative;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  background: var(--surface);
  transition: border-color 200ms ease;
}

.route-card__yaml {
  margin: 0;
  padding: 11px 14px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-variant-ligatures: none;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

.route-card__yaml i,
.route-card__yaml b {
  font-style: normal;
  font-weight: 400;
}

.route-card__yaml mark {
  margin: -1px -3px;
  padding: 1px 3px;
  border-radius: 3px;
  background: none;
  color: inherit;
}

.route-card__verdict {
  --icon-size: 15px;

  display: flex;
  gap: 6px;
  align-items: center;
  padding: 7px 14px;
  border-top: 1px solid theme('colors.landing-border');
  font-size: 12px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.route-card--taken {
  border-color: theme('colors.accent.DEFAULT');
}

.route-card--taken i { color: theme('colors.code.keyword'); }
.route-card--taken b { color: theme('colors.code.string'); }

.route-card--taken mark {
  background: var(--info-bg);
  box-shadow: inset 0 0 0 1px var(--info-line);
  color: var(--info);
}

.route-card--taken .route-card__verdict {
  border-color: var(--info-line);
  color: var(--info);
}

.route-card--missed .route-card__yaml {
  color: theme('colors.code.comment');
}

@media (max-width: 1199px) {
  .route-card__yaml {
    padding: 10px 12px;
  }
}

/* Each webhook stands on top of its receiver; a missed one stands alone. */
@media (max-width: 999px) {
  .route-card--taken {
    border-bottom-style: dashed;
    border-radius: 12px 12px 0 0;
  }
}
</style>
