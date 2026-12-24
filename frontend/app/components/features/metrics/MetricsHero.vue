<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import MetricCard from '~/components/features/metrics/MetricCard.vue'
import { PHONE_CHARTS, STORY_START, storySteps, troubleRange } from '~/data/metrics-demo'
import type { MetricSet } from '~/shared/lib/metrics/metric'

// The hero of /features/metrics: the wall of charts and a story on it. A
// step marks its chart and shades the same minutes on all of them.
const props = defineProps<{ set: MetricSet }>()
const emit = defineEmits<{ open: [metric: string] }>()

const steps = storySteps(props.set)
const trouble = troubleRange(props.set)

const current = ref<number | null>(null)
const marked = computed(() => (current.value === null ? null : steps[current.value]!.metric))
const isAllShown = ref(false)
const wall = ref<HTMLElement | null>(null)

// The same step again: back to the whole wall.
async function choose(step: number) {
  current.value = current.value === step ? null : step
  await nextTick()
  // One chart under another (phones): the marked one may be off screen.
  if (marked.value && window.matchMedia('(max-width: 599px)').matches) {
    wall.value?.querySelector('.metric-card--marked')?.scrollIntoView({ block: 'nearest' })
  }
}
</script>

<template>
  <section class="metrics-hero">
    <div class="metrics-hero__wrap">
      <FeatureIntro
        feature="metrics"
        layout="row"
        title="Every metric of every service, on one wall"
        text="Point OpenTelemetry or a Sentry SDK at Buggregator. Each metric gets its chart by itself, grouped by service. There are no dashboards to build."
      />

      <div class="story">
        <ol class="story__steps" aria-label="Find the cause">
          <li v-for="(step, i) in steps" :key="step.metric">
            <button type="button" class="story__step" :aria-pressed="current === i" @click="choose(i)">{{ i + 1 }}. {{ step.label }}</button>
          </li>
        </ol>
        <p class="story__text" aria-live="polite">{{ current === null ? STORY_START : steps[current]!.text }}</p>
      </div>

      <div id="metrics-wall" ref="wall" class="wall" :class="{ 'wall--focus': marked }">
        <MetricCard
          v-for="(metric, i) in set.metrics"
          :key="metric.name"
          :metric="metric"
          :set="set"
          is-button
          :is-marked="metric.name === marked"
          :band="marked ? trouble : null"
          :class="{ 'wall__extra': i >= PHONE_CHARTS && !isAllShown }"
          @click="emit('open', metric.name)"
        />
      </div>
      <button type="button" class="wall-more" :aria-expanded="isAllShown" aria-controls="metrics-wall" @click="isAllShown = !isAllShown">
        {{ isAllShown ? 'Show fewer charts' : `Show all ${set.metrics.length} charts` }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.metrics-hero {
  padding: 108px 0 72px;
  background: radial-gradient(ellipse 60% 50% at 50% 0, rgba(51, 140, 237, 0.08), transparent 70%) theme('colors.landing-deepest');
}

.metrics-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.story {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 20px;
  align-items: center;
  margin-top: 32px;
  padding: 16px 18px;
  border: 1px solid theme('colors.landing-border');
  border-bottom: 0;
  border-radius: 14px 14px 0 0;
  background: theme('colors.landing-surface');
}

.story__steps {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.story__step {
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-base');
  font-size: 13.5px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.code.text');
}

.story__step:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.story__step[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.story__step:focus-visible,
.wall-more:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.story__text {
  display: flex;
  flex: 1 1 340px;
  align-items: center;
  min-height: 45px;
  font-size: 15px;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.wall {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  padding: 18px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 0 0 14px 14px;
  background: #111827;
}

.wall--focus > :not(.metric-card--marked) {
  opacity: 0.55;
}

.wall--focus > :not(.metric-card--marked):is(:hover, :focus-visible) {
  opacity: 1;
}

.wall-more {
  display: none;
}

@media (max-width: 1199px) {
  .wall {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 899px) {
  .wall {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .metrics-hero {
    padding-top: 92px;
  }

  .metrics-hero__wrap {
    padding: 0 16px;
  }

  .story__step {
    min-height: 44px;
  }
}

@media (max-width: 599px) {
  .story__steps {
    flex-wrap: nowrap;
    margin: 0 -18px;
    padding: 3px 18px;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .story {
    gap: 6px;
  }

  .wall {
    grid-template-columns: minmax(0, 1fr);
    padding: 12px;
    border-radius: 0;
  }

  .wall__extra {
    display: none;
  }

  .wall-more {
    display: block;
    width: 100%;
    min-height: 48px;
    border: 1px solid theme('colors.landing-border');
    border-top: 0;
    border-radius: 0 0 14px 14px;
    background: theme('colors.landing-surface');
    font-size: 15px;
    font-weight: 500;
  }

  .wall-more:hover {
    background: theme('colors.landing-elevated');
  }
}
</style>
