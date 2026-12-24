<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import LitCode from './LitCode.vue'
import MemoryChart from './MemoryChart.vue'
import RunResult from './RunResult.vue'
import { exportCode, formatCount, LOAD_WAYS, ORDER_COUNTS, runStory, type LoadWay, type RunSet } from './runs'

// The hero of /features/inspector: one export written three ways. Every state
// is a stored run, nothing is computed.
const props = defineProps<{ exports: RunSet['exports'] }>()

const way = ref<LoadWay>('get')
const countIndex = ref(ORDER_COUNTS.length - 1)
const run = computed(() => props.exports[way.value][countIndex.value]!)
const count = computed(() => formatCount(ORDER_COUNTS[countIndex.value]!))
const code = computed(() => exportCode(way.value, ORDER_COUNTS[countIndex.value]!))
const story = computed(() => runStory(way.value, countIndex.value, run.value))
const ordersId = useId()
</script>

<template>
  <section class="inspector-hero">
    <div class="inspector-hero__wrap">
      <FeatureIntro
        feature="inspector"
        layout="row"
        title="The time and the memory of every run"
        text="One export of a shop, written three ways, each run for real in Laravel at 128 MB. Change the way and the number of orders. The orders are the same, the memory is not."
        app-href="#screen"
      />

      <div class="export">
        <div class="export__controls">
          <div class="export__control">
            <span aria-hidden="true">Load with</span>
            <SegmentedButtons v-model="way" :options="LOAD_WAYS" label="Load with" tone="app" />
          </div>
          <div class="export__control">
            <label :for="ordersId">Orders</label>
            <input :id="ordersId" v-model.number="countIndex" type="range" min="0" :max="ORDER_COUNTS.length - 1" step="1" :aria-valuetext="`${count} orders`">
            <output :for="ordersId">{{ count }}</output>
          </div>
        </div>

        <div class="export__body">
          <RunResult class="export__run" :run="run" :way="way" :story="story" />
          <div class="export__cause">
            <LitCode class="export__code" :lines="code" label="The code of the export" />
            <div class="export__chart">
              <h2>Memory peak by number of orders</h2>
              <MemoryChart :exports="exports" :way="way" :count-index="countIndex" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.inspector-hero {
  --title-width: 20em;

  padding: var(--feature-hero-top) 0 72px;
  background: radial-gradient(ellipse 60% 50% at 50% 0, rgba(51, 140, 237, 0.08), transparent 70%) theme('colors.landing-deepest');
}

.inspector-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.inspector-hero :deep(.feature-intro__title) {
  text-wrap: balance;
}

.export {
  margin-top: 24px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: #111827;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
}

.export__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 44px;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid #374151;
  background: #1f2937;
}

.export__control {
  display: flex;
  gap: 12px;
  align-items: center;
  font-size: 14px;
  color: #c3cad5;
}

.export__control :deep(.segments__button) {
  font-family: "JetBrains Mono", monospace;
  font-variant-ligatures: none;
}

.export__control input {
  width: 210px;
  height: 32px;
  margin: 0;
  accent-color: theme('colors.accent.DEFAULT');
  cursor: pointer;
}

.export__control input:focus-visible {
  border-radius: 8px;
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.export__control output {
  min-width: 62px;
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-weight: 500;
  color: #fff;
}

.export__body {
  display: grid;
  grid-template-columns: minmax(0, 472px) minmax(0, 1fr);
}

/* The result is first in the page and on a phone; wide, the code is on its left. */
.export__run {
  grid-column: 2;
  grid-row: 1;
}

.export__cause {
  display: flex;
  flex-direction: column;
  grid-column: 1;
  grid-row: 1;
  min-width: 0;
  border-right: 1px solid #374151;
}

.export__chart {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 14px 18px 12px;
  border-top: 1px solid #374151;
}

.export__chart h2 {
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  color: #e5e7eb;
}

.export__chart svg {
  margin: auto 0;
}

@media (max-width: 1099px) {
  .export__body {
    grid-template-columns: minmax(0, 1fr);
  }

  .export__run,
  .export__cause {
    grid-column: 1;
    grid-row: auto;
  }

  .export__cause {
    border-top: 1px solid #374151;
    border-right: 0;
  }

  .export__chart svg {
    max-width: 560px;
  }

  /* Room for the four lines of chunkById(): the chart below stands still. */
  .export__code {
    min-height: 119px;
  }
}

@media (max-width: 767px) {
  .inspector-hero {
    padding: var(--feature-hero-top) 0 56px;
  }

  .inspector-hero__wrap {
    padding: 0 16px;
  }
}

@media (max-width: 599px) {
  .export__code {
    min-height: 108px;
  }

  .export__controls {
    gap: 10px;
    padding: 12px 14px;
  }

  .export__control {
    flex-wrap: wrap;
    gap: 6px 12px;
    width: 100%;
  }

  .export__control input {
    flex: 1;
    width: auto;
    min-width: 0;
    height: 44px;
  }

  .export__control :deep(.segments) {
    display: flex;
    width: 100%;
  }

  .export__control :deep(.segments__button) {
    flex: 1;
    padding: 0 4px;
    font-size: 12.5px;
  }
}
</style>
