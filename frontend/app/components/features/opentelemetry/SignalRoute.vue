<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { Route } from './otlp-path'

// One request of the SDK: the signal, the address with what the SDK added,
// and where it ends.
const props = defineProps<{ route: Route }>()

const name = computed(() => props.route.signal[0]!.toUpperCase() + props.route.signal.slice(1))
const icon = computed(() => {
  const { tone, dumpPath } = props.route.verdict
  if (tone === 'ok') return 'check'
  return dumpPath ? 'http-dump' : 'alert'
})
</script>

<template>
  <li class="route">
    <b>{{ name }}</b>
    <span class="route__address">POST {{ route.written }}<mark v-if="route.added">{{ route.added }}</mark></span>
    <span class="route__verdict" :class="`is-${route.verdict.tone}`"><FeatureIcon :name="icon" /><span>{{ route.verdict.text }}</span></span>
  </li>
</template>

<style scoped>
.route {
  display: grid;
  grid-template-columns: 84px minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 16px;
  align-items: center;
  padding: 15px 18px;
  border-top: 1px solid theme('colors.landing-border');
}

.route:first-child {
  border-top: 0;
}

.route b {
  font-size: 15px;
  font-weight: 600;
}

.route__address {
  min-width: 0;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-variant-ligatures: none;
  line-height: 1.5;
  color: var(--text-2);
}

.route__address mark {
  padding: 1px 3px;
  border-radius: 4px;
  background: var(--info-bg);
  color: var(--info);
}

.route__verdict {
  --icon-size: 18px;

  display: inline-flex;
  gap: 5px;
  align-items: flex-start;
  min-width: 0;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.45;
}

.route__verdict .feature-icon {
  margin-top: 1px;
}

.is-ok { color: theme('colors.ok.DEFAULT'); }
.is-warn { color: theme('colors.warn.DEFAULT'); }
.is-error { color: theme('colors.err.DEFAULT'); }

@media (max-width: 899px) {
  .route {
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }
}
</style>
