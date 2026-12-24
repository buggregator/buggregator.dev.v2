<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import CodeBox from '~/components/features/http-proxy/CodeBox.vue'
import { ODDS_SEED } from '~/data/proxy-demo'
import { countResults, drawLuck, orderResults, type OrderResult } from '~/shared/lib/proxy/retry-odds'

// A rule that breaks a part of the calls: 100 orders with the same luck,
// only the odds and the retries change.
const RETRIES = [{ value: '0', label: 'None' }, { value: '1', label: 'One' }, { value: '2', label: 'Two' }]
const RESULTS: Record<OrderResult, { icon: 'check' | 'refresh' | 'times', label: string }> = {
  paid: { icon: 'check', label: 'paid at once' },
  retried: { icon: 'refresh', label: 'saved by a retry' },
  lost: { icon: 'times', label: 'lost' },
}

const luck = drawLuck(ODDS_SEED, 100)
const percent = ref(20)
const retries = ref('0')

const results = computed(() => orderResults(luck, percent.value, Number(retries.value)))
const counts = computed(() => countResults(results.value))
const summary = computed(() => (retries.value === '0'
  ? 'Every failed call is a lost payment. Turn a retry on.'
  : `${counts.value.retried} more failed at first, and a retry saved them.`))
const rule = computed(() => `host: api.payments.example\naction: reset\nprobability: ${percent.value}`)
</script>

<template>
  <div class="odds">
    <div class="odds__controls">
      <p class="odds__lost" aria-live="polite">{{ counts.lost }} of 100 payments lost<small>{{ summary }}</small></p>
      <label class="odds__label" for="odds-percent"><span>The rule acts on</span><output for="odds-percent">{{ percent }} %</output></label>
      <input id="odds-percent" v-model.number="percent" type="range" min="5" max="60" step="5" :aria-valuetext="`${percent} % of the calls`">
      <p class="odds__label">Retries in the app</p>
      <SegmentedButtons v-model="retries" :options="RETRIES" label="Retries in the app" />
      <CodeBox class="odds__rule" :code="rule" lang="config" />
    </div>
    <div>
      <div class="odds__grid" role="img" :aria-label="`${counts.paid} paid at the first try, ${counts.retried} saved by a retry, ${counts.lost} lost`">
        <span v-for="(result, i) in results" :key="i" :class="`odds__order--${result}`"><FeatureIcon :name="RESULTS[result].icon" /></span>
      </div>
      <ul class="odds__key">
        <li v-for="(result, id) in RESULTS" :key="id"><span :class="`odds__order--${id}`"><FeatureIcon :name="result.icon" /></span>{{ result.label }} <b>{{ counts[id] }}</b></li>
      </ul>
      <p class="odds__note">100 orders, drawn in this page with the odds of the rule.</p>
    </div>
  </div>
</template>

<style scoped>
.odds {
  display: grid;
  grid-template-columns: 330px minmax(0, 1fr);
  gap: 48px;
  align-items: center;
}

.odds__controls {
  min-width: 0;
}

.odds__lost {
  font-size: 44px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.odds__lost small {
  display: block;
  min-height: 48px;
  margin-top: 8px;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: 0;
  color: theme('colors.on-dark.secondary');
}

.odds__label {
  display: flex;
  justify-content: space-between;
  margin: 26px 0 8px;
  font-size: 15px;
  font-weight: 600;
}

.odds__label output {
  font-family: "JetBrains Mono", monospace;
  font-weight: 500;
}

.odds input {
  width: 100%;
  height: 32px;
  margin: 0;
  background: none;
  accent-color: theme('colors.accent.DEFAULT');
  cursor: pointer;
}

.odds input:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.odds__rule {
  margin-top: 26px;
}

.odds__grid {
  display: grid;
  grid-template-columns: repeat(20, minmax(0, 1fr));
  gap: 6px;
}

.odds__grid span[class^="odds__order"] {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  border-radius: 5px;
}

.odds__grid .feature-icon {
  --icon-size: 62%;
}

.odds .feature-icon :deep(svg) {
  stroke-width: 2.6;
}

.odds__order--paid { background: var(--info-bg); color: var(--link); }
.odds__order--retried { background: var(--ok-line); color: var(--ok); }
.odds__order--lost { background: var(--err-line); color: var(--text); }

.odds__key {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.odds__key li {
  display: flex;
  gap: 8px;
  align-items: center;
}

.odds__key span[class^="odds__order"] {
  --icon-size: 13px;

  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 4px;
}

.odds__key b {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--text);
}

.odds__note {
  margin-top: 12px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 1239px) {
  .odds {
    grid-template-columns: 280px minmax(0, 1fr);
    gap: 32px;
  }

  .odds__grid {
    gap: 4px;
  }
}

@media (max-width: 999px) {
  .odds {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .odds__lost {
    font-size: 38px;
  }

  .odds input {
    height: 44px;
  }

  .odds__grid {
    grid-template-columns: repeat(10, minmax(0, 1fr));
    gap: 6px;
  }
}
</style>
