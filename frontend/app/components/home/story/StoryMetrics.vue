<script setup lang="ts">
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
  timeout: height(timeout[i]!),
  label: i % LABEL_EVERY === 3 ? clock(startMinute + i * stepMinutes) : '',
}))
</script>

<template>
  <div class="story-app">
    <div class="story-app__head">
      <span class="home-tag">payments</span><b class="story-metrics__name">payments.failed</b>
      <span class="story-metrics__sum">{{ TIMEOUTS }} timeouts</span>
    </div>
    <div class="story-metrics__chart" role="img" :aria-label="t('home.story.chart', { declined: MOST_DECLINED, n: TIMEOUTS })">
      <div v-for="(c, i) in columns" :key="i" class="story-metrics__column">
        <i class="is-timeout" :style="{ height: c.timeout }" /><i :style="{ height: c.declined }" />
        <span v-if="c.label">{{ c.label }}</span>
      </div>
    </div>
    <p class="story-metrics__legend"><span><i />declined</span><span><i class="is-timeout" />timeout</span></p>
  </div>
</template>

<style scoped>
.story-metrics__name {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 500;
}

.story-metrics__sum {
  margin-left: auto;
  font-size: 26px;
  font-weight: 700;
}

.story-metrics__chart {
  display: flex;
  gap: 5px;
  height: 190px;
  margin: 14px 0 26px;
  border-bottom: 1px solid var(--app-line);
  background: linear-gradient(var(--app-line), var(--app-line)) 0 50% / 100% 1px no-repeat;
}

.story-metrics__column {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
}

.story-metrics__column i,
.story-metrics__legend i {
  background: #338ced;
}

.story-metrics__chart .is-timeout,
.story-metrics__legend .is-timeout {
  background: #e76624;
}

.story-metrics__column span {
  position: absolute;
  top: calc(100% + 5px);
  left: 50%;
  font-size: 12px;
  color: var(--app-dim);
  transform: translateX(-50%);
}

.story-metrics__legend {
  display: flex;
  gap: 18px;
  font-size: 13px;
  color: #d1d5db;
}

.story-metrics__legend span {
  display: flex;
  align-items: center;
  gap: 7px;
}

.story-metrics__legend i {
  width: 10px;
  height: 10px;
  border-radius: 2px;
}

.is-on .story-metrics__column {
  transform-origin: bottom;
  animation: rise 0.7s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes rise {
  from { transform: scaleY(0); }
}

@media (max-width: 767px) {
  .story-metrics__chart {
    gap: 2px;
    height: 150px;
  }

  .story-metrics__sum {
    margin-left: 0;
    font-size: 22px;
  }
}
</style>
