<script setup lang="ts">
import { percent } from './lanes'
import { ordersRequest, type OrdersLoad } from './orders-page'

// How long the request takes, and both ways of loading beside each other.
const props = defineProps<{ load: OrdersLoad }>()

const ways = computed(() => {
  const times = [false, true].map(isEager => ordersRequest({ ...props.load, isEager }).totalMs)
  return times.map((ms, i) => ({
    label: i ? 'All at once' : 'One by one',
    ms: Math.round(ms),
    width: percent(ms, Math.max(...times)),
    tone: Boolean(i) === props.load.isEager ? (i ? 'good' : 'slow') : undefined,
  }))
})
const total = computed(() => ways.value[props.load.isEager ? 1 : 0]!.ms)
</script>

<template>
  <div class="cost">
    <h3>The request takes</h3>
    <p class="cost__total" aria-live="polite">{{ total }} ms <small>for {{ load.orders }} order{{ load.orders === 1 ? '' : 's' }}</small></p>
    <div v-for="way in ways" :key="way.label" class="cost__way">
      <span>{{ way.label }}</span>
      <i :class="way.tone && `cost__bar--${way.tone}`" :style="{ width: way.width }" />
      <b>{{ way.ms }} ms</b>
    </div>
  </div>
</template>

<style scoped>
.cost {
  padding: 16px 20px;
  border-bottom: 1px solid var(--line);
  font-variant-numeric: tabular-nums;
}

.cost__total {
  display: flex;
  gap: 10px;
  align-items: baseline;
  margin: 4px 0 6px;
  font-size: 38px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.cost__total small {
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--text-2);
}

.cost__way {
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr) 62px;
  gap: 10px;
  align-items: center;
  margin-top: 5px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-2);
}

.cost__way i {
  height: 9px;
  border-radius: 2px;
  background: var(--ink-400);
  transition: width 250ms ease;
}

.cost__way .cost__bar--slow { background: var(--accent); }
.cost__way .cost__bar--good { background: theme('colors.ok.DEFAULT'); }

.cost__way b {
  font-family: "JetBrains Mono", monospace;
  font-weight: 500;
  text-align: right;
  color: var(--text);
}

@media (max-width: 639px) {
  .cost {
    padding-right: 14px;
    padding-left: 14px;
  }

  .cost__total {
    font-size: 32px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cost__way i {
    transition: none;
  }
}
</style>
