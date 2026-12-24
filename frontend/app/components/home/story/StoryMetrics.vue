<script setup lang="ts">
import HomeWindow from '~/components/home/HomeWindow.vue'
import { FAILED_PAYMENTS, MOST_DECLINED, TIMEOUTS } from '~/data/home-story'
import { clock } from '~/shared/lib/metrics/metric'

// Step 4: failed payments by reason; the orange columns are the ten minutes
// when the provider was slow. HTML, not SVG: the labels keep their size.
const { t } = useI18n()
const { declined, timeout, startMinute, stepMinutes } = FAILED_PAYMENTS
const highest = Math.max(...declined.map((n, i) => n + timeout[i]!))
const height = (n: number) => `${n / highest * 100}%`
const LABEL_EVERY = 8
const columns = declined.map((n, i) => ({
  declined: height(n),
  timeout: timeout[i] ? height(timeout[i]) : null,
  label: i % LABEL_EVERY === 3 ? clock(startMinute + i * stepMinutes) : '',
}))
</script>

<template>
  <HomeWindow class="pane" address="payments.failed">
    <template #name>{{ TIMEOUTS }} timeouts</template>
    <div class="in">
      <div class="row"><span class="tag">payments</span></div>
      <div class="bars" role="img" :aria-label="t('home.story.chart', { declined: MOST_DECLINED, n: TIMEOUTS })">
        <span v-for="(c, i) in columns" :key="i">
          <i v-if="c.timeout" class="out" :style="{ height: c.timeout }" /><i :style="{ height: c.declined }" />
          <em v-if="c.label">{{ c.label }}</em>
        </span>
      </div>
      <div class="keys"><span><i />declined</span><span><i class="out" />timeout</span></div>
    </div>
  </HomeWindow>
</template>

<style scoped>
.bars em {
  font-style: normal;
}

.is-on .bars > span {
  transform-origin: bottom;
  animation: rise 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes rise {
  from { transform: scaleY(0); }
}
</style>
