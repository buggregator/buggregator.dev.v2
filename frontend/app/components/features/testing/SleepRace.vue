<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { TIMES_ICON } from '~/components/features/testing/testing-icons'
import { SCALE_SECONDS, sleepRace, type Outcome } from '~/shared/lib/testing/sleep-race'

// A fixed pause next to a waiting call: the visitor moves the SMS.
const arrival = ref(0.3)
const race = computed(() => sleepRace(arrival.value))
const sliderId = useId()

const ICONS = { good: { name: 'check' }, wasteful: { name: 'clock' }, failed: { svg: TIMES_ICON } } as const satisfies Record<Outcome, object>
</script>

<template>
  <div class="race">
    <label :for="sliderId" class="race__label">The SMS arrives after <b>{{ arrival.toFixed(1) }} s</b></label>
    <div class="race__row race__row--slider">
      <input
        :id="sliderId"
        v-model.number="arrival"
        type="range"
        min="0.1"
        :max="SCALE_SECONDS"
        step="0.1"
        autocomplete="off"
        :aria-valuetext="`${arrival.toFixed(1)} seconds`"
      >
    </div>
    <div v-for="row in race.rows" :key="row.code" class="race__row">
      <code>{{ row.code }}</code>
      <div class="race__track" aria-hidden="true">
        <i v-if="row.wastes" class="race__waste" :style="{ left: `${row.works}%`, width: `${row.wastes}%` }" />
        <i class="race__bar" :class="{ 'race__bar--failed': row.outcome === 'failed' }" :style="{ width: `${row.works}%` }" />
        <b :style="{ left: `${race.arrival}%` }" />
      </div>
      <p class="race__result" :class="`race__result--${row.outcome}`"><FeatureIcon v-bind="ICONS[row.outcome]" />{{ row.text }}</p>
    </div>
    <div class="race__scale" aria-hidden="true"><span>0 s</span><span>5</span><span>10</span><span>15</span><span>20</span></div>
  </div>
</template>

<style scoped>
.race {
  --race-name: 150px;
  --race-result: 250px;

  padding: 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.race__label {
  font-size: 17px;
  color: theme('colors.code.text');
}

.race__label b {
  margin-left: 4px;
  font-size: 26px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: #fff;
}

.race__row {
  display: grid;
  grid-template-columns: var(--race-name) minmax(0, 1fr) var(--race-result);
  gap: 18px;
  align-items: center;
  padding: 12px 0;
  border-top: 1px solid theme('colors.landing-border');
}

.race__row--slider {
  padding: 0;
  border: 0;
}

.race__row input {
  grid-column: 2;
  width: 100%;
  height: 44px;
  margin: 0;
  accent-color: theme('colors.accent.DEFAULT');
  cursor: pointer;
}

.race__row input:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.race__row code {
  font-family: "JetBrains Mono", monospace;
  font-size: 14.5px;
  font-weight: 500;
}

.race__track {
  position: relative;
  height: 30px;
  border-radius: 6px;
  background: theme('colors.landing-base');
}

.race__bar,
.race__waste {
  position: absolute;
  top: 0;
  height: 30px;
  border-radius: 6px;
}

.race__bar {
  left: 0;
  background: #3b82f6;
}

.race__bar--failed {
  background: #eb6263;
}

.race__waste {
  background: repeating-linear-gradient(45deg, #3b4a63 0 6px, #2b374b 6px 12px);
}

/* The moment the SMS is there. */
.race__track b {
  position: absolute;
  top: -6px;
  width: 2px;
  height: 42px;
  background: theme('colors.warn.DEFAULT');
}

.race__result {
  --icon-size: 18px;

  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 15px;
  line-height: 1.4;
}

.race__result--good .feature-icon { color: theme('colors.ok.DEFAULT'); }
.race__result--wasteful .feature-icon { color: theme('colors.warn.DEFAULT'); }
.race__result--failed .feature-icon { color: theme('colors.err.DEFAULT'); }

.race__scale {
  display: flex;
  justify-content: space-between;
  margin: 2px calc(var(--race-result) + 18px) 0 calc(var(--race-name) + 18px);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 1199px) {
  .race {
    --race-name: 130px;
    --race-result: 210px;
  }
}

@media (max-width: 899px) {
  .race__row {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  .race__row input {
    grid-column: 1;
  }

  .race__scale {
    margin: 2px 0 0;
  }
}

@media (max-width: 599px) {
  .race {
    padding: 16px;
  }
}
</style>
