<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import FixCard from './FixCard.vue'
import FlameChart from './FlameChart.vue'
import FunctionDetail from './FunctionDetail.vue'
import type { Runs } from './profile'
import { FIXES, STORY } from './report-story'
import { useReportFixes } from './useReportFixes'

// The hero of /features/profiler: two fixes of a slow report as switches, and
// the flame chart that shrinks with them. Every state is a measured run.
const props = defineProps<{ runs: Runs }>()

const { fixes, isFilled, chosen, run, total, width, bars, chosenBar, saved, rows } = useReportFixes(props.runs)
// Counted in tenths: the shared counter runs over whole numbers.
const shownTenths = useCountTo(() => Math.round(total.value * 10), 500)
const isFast = computed(() => total.value < 100)

const SCALES = [{ value: false, label: 'Same scale' }, { value: true, label: 'Fill the width' }]
</script>

<template>
  <section class="profiler-hero">
    <div class="profiler-hero__wrap">
      <FeatureIntro
        feature="profiler"
        layout="row"
        title="Find the slow function. Fix it. Prove it"
        text="Buggregator draws what every PHP function of a request cost: time, CPU, memory, calls."
        app-href="#screen"
      />

      <div class="report">
        <div class="report__top">
          <p class="report__time" :class="{ 'report__time--fast': isFast }"><b>{{ (shownTenths / 10).toFixed(1) }}</b> ms</p>
          <p class="report__story" aria-live="polite">
            <template v-for="(part, i) in STORY[run]" :key="i"><template v-if="typeof part === 'string'">{{ part }}</template><b v-else>{{ part.strong }}</b></template>
          </p>
          <SegmentedButtons v-model="isFilled" :options="SCALES" label="Scale of the chart" />
        </div>

        <FlameChart v-model:chosen="chosen" :bars="bars" :rows="rows" :total="total" :width="width" />

        <div class="report__controls">
          <FixCard v-for="(fix, i) in FIXES" :key="fix.title" v-model="fixes[i]" :fix="fix" :saved="saved[i] ?? null" />
          <FunctionDetail class="report__function" :name="chosen" :bar="chosenBar" :total="total" />
        </div>
      </div>
      <p class="profiler-hero__note">Four real profiles of the same page, one for every position of the switches. Click a bar to read it.</p>
    </div>
  </section>
</template>

<style scoped>
.profiler-hero {
  --title-width: 20em;

  padding: var(--feature-hero-top) 0 56px;
  background: radial-gradient(ellipse 60% 50% at 50% 0, rgba(255, 95, 95, 0.08), transparent 70%) theme('colors.landing-deepest');
}

.profiler-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.profiler-hero :deep(.feature-intro__title) {
  text-wrap: balance;
}

.profiler-hero__note {
  margin-top: 14px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.report {
  margin-top: 24px;
  overflow: clip;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: #111827;
}

.report__top {
  display: flex;
  gap: 14px 28px;
  align-items: center;
  min-height: 92px;
  padding: 14px 20px;
  border-bottom: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
}

.report__time {
  flex: none;
  width: 196px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
  color: #ffb2b2;
  transition: color 300ms ease;
}

.report__time--fast {
  color: #4ade80;
}

.report__time b {
  font-size: 52px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.03em;
}

.report__story {
  flex: 1;
  font-size: 15.5px;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.report__story b {
  font-weight: 700;
  color: #fff;
}

.report__top .segments {
  flex: none;
}

.report__controls {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr) minmax(0, 0.95fr);
  border-top: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
}

.report__controls > * + * {
  border-left: 1px solid theme('colors.landing-border');
}

@media (max-width: 1199px) {
  .report__top {
    min-height: 99px;
  }

  .report__controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .report__controls .report__function {
    grid-column: 1 / -1;
    border-top: 1px solid theme('colors.landing-border');
    border-left: 0;
  }
}

@media (max-width: 899px) {
  .report__top {
    flex-wrap: wrap;
  }

  .report__story {
    flex-basis: 100%;
    order: 3;
  }

  .report__top .segments {
    margin-left: auto;
  }

  .report__controls {
    grid-template-columns: minmax(0, 1fr);
  }

  .report__controls > * + * {
    border-top: 1px solid theme('colors.landing-border');
    border-left: 0;
  }
}

/* The number and the story stay in sight while the switches are used. */
@media (max-width: 767px) {
  .profiler-hero {
    padding: var(--feature-hero-top) 0 44px;
  }

  .profiler-hero__wrap {
    padding: 0 16px;
  }

  .report__top {
    position: sticky;
    top: 64px;
    z-index: 6;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 8px;
    min-height: 0;
    padding: 12px 14px;
  }

  .report__time {
    width: auto;
  }

  .report__time b {
    font-size: 36px;
  }

  .report__top .segments {
    justify-self: end;
  }

  .report__story {
    grid-column: 1 / -1;
    min-height: 88px;
    font-size: 14.5px;
  }

  .report__top :deep(.segments__button) {
    padding: 0 7px;
  }
}
</style>
