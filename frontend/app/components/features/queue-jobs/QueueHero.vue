<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import RichLine from '~/components/features/page/RichLine.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { SITE_ICONS } from '~/data/feature-icons'
import JobReport from './JobReport.vue'
import QueueChart from './QueueChart.vue'
import QueueLine from './QueueLine.vue'
import SignInPage from './SignInPage.vue'
import { QUEUE_ICONS } from './queue-icons'
import { ANNA, annaAt, SCALE_SECONDS, type QueueRun } from './queue-run'
import { commandOf, sayOf } from './queue-story'
import { useQueueRun } from './useQueueRun'

// The hero of /features/queue-jobs: Anna's sign-in code behind an export of 18
// seconds. The visitor adds a worker or puts mail first; every state is a
// measured run.
const props = defineProps<{ runs: QueueRun[] }>()

const WORKERS = [{ value: 1, label: '1' }, { value: 2, label: '2' }]
const ORDERS = [{ value: false, label: 'In turn' }, { value: true, label: 'Mail first' }]

const panel = ref<HTMLElement | null>(null)
const { workers, isMailFirst, run, at, isPlaying, isCalm, isOver, pause, press, moveTo } = useQueueRun(props.runs, panel)

const anna = computed(() => annaAt(run.value, at.value))
const button = computed(() => {
  if (isCalm.value) return isOver.value ? { icon: QUEUE_ICONS.again, label: 'To the start' } : { icon: SITE_ICONS.play, label: 'To the end' }
  if (isPlaying.value) return { icon: QUEUE_ICONS.pause, label: 'Pause' }
  return isOver.value ? { icon: QUEUE_ICONS.again, label: 'Again' } : { icon: SITE_ICONS.play, label: 'Play' }
})
</script>

<template>
  <section class="queue-hero">
    <div class="queue-hero__wrap">
      <FeatureIntro
        feature="queues"
        layout="row"
        title="The job took 0.1 s. Anna waited 19 s"
        text="Buggregator shows how long each job of your queue waited, how long it ran, how often it was tried and which request sent it."
      />

      <div ref="panel" class="queue-panel">
        <div class="queue-panel__top">
          <div class="queue-panel__switch"><span aria-hidden="true">Workers</span><SegmentedButtons v-model="workers" :options="WORKERS" label="Workers" /></div>
          <div class="queue-panel__switch"><span aria-hidden="true">Order</span><SegmentedButtons v-model="isMailFirst" :options="ORDERS" label="Order" /></div>
          <p aria-live="polite"><RichLine :text="sayOf(workers, isMailFirst)" /></p>
        </div>
        <div class="queue-panel__stage">
          <SignInPage :step="anna.step" :seconds="anna.seconds" />
          <div class="queue-panel__queue">
            <QueueLine :run="run" :at="at" />
            <QueueChart class="queue-panel__chart" :run="run" :at="at" />
            <div class="queue-panel__controls">
              <button type="button" @click="press"><FeatureIcon :svg="button.icon" />{{ button.label }}</button>
              <input
                :value="at"
                type="range"
                min="0"
                :max="SCALE_SECONDS"
                step="0.1"
                autocomplete="off"
                aria-label="Second of the run"
                :aria-valuetext="`${at.toFixed(1)} seconds`"
                @pointerdown="pause"
                @input="moveTo(Number(($event.target as HTMLInputElement).value))"
              >
              <span class="queue-panel__key" aria-hidden="true"><i class="queue-panel__waits" />waits<i class="queue-panel__runs" />runs</span>
            </div>
          </div>
          <JobReport class="queue-panel__report" :job="run.jobs[ANNA]!" :is-done="anna.step === 'in'" />
        </div>
      </div>
      <p class="queue-hero__note">Four real runs with Laravel 13, played four times as fast. This one: <code>{{ commandOf(isMailFirst) }}</code></p>
    </div>
  </section>
</template>

<style scoped>
.queue-hero {
  --title-width: 18em;
  --intro-title-gap: 10px;

  padding: var(--feature-hero-top) 0 56px;
  background: radial-gradient(ellipse 60% 50% at 40% 0, rgba(251, 191, 36, 0.055), transparent 70%) theme('colors.landing-deepest');
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.queue-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.queue-hero :deep(.feature-intro__title) {
  text-wrap: balance;
}

.queue-hero__note {
  margin-top: 14px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.queue-hero__note code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
  font-variant-ligatures: none;
  color: #dbe4ee;
}

.queue-panel {
  margin-top: 24px;
  overflow: clip;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: #0d1320;
}

.queue-panel__top {
  display: flex;
  gap: 12px 26px;
  align-items: center;
  min-height: 78px;
  padding: 14px 20px;
  border-bottom: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
}

.queue-panel__switch {
  display: flex;
  flex: none;
  gap: 10px;
  align-items: center;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.queue-panel__top p {
  flex: 1;
  font-size: 15px;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.queue-panel__stage {
  display: grid;
  grid-template-columns: 266px minmax(0, 1fr) 278px;
  min-height: 470px;
}

.queue-panel__stage > * {
  min-width: 0;
}

.queue-panel__queue {
  display: flex;
  flex-direction: column;
  padding: 0 20px 14px;
}

.queue-panel__chart {
  margin-top: 18px;
}

.queue-panel__controls {
  display: flex;
  gap: 14px;
  align-items: center;
  margin-top: auto;
  padding-top: 12px;
}

.queue-panel__controls button {
  --icon-size: 15px;

  display: inline-flex;
  flex: none;
  gap: 8px;
  align-items: center;
  justify-content: center;
  min-width: 92px;
  min-height: 36px;
  padding: 0 13px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  transition: background-color 150ms ease;
}

.queue-panel__controls button:hover {
  background: theme('colors.landing-elevated');
}

.queue-panel__controls button:focus-visible,
.queue-panel__controls input:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.queue-panel__controls input {
  flex: 1;
  min-width: 60px;
  height: 36px;
  margin: 0;
  accent-color: #60a5fa;
}

.queue-panel__key {
  display: flex;
  gap: 6px;
  align-items: center;
  font-size: 13px;
  color: #c3cad5;
}

.queue-panel__key i {
  width: 20px;
  height: 11px;
  border-radius: 2px;
}

.queue-panel__waits {
  background: repeating-linear-gradient(115deg, #526079 0 2px, transparent 2px 6px);
}

.queue-panel__runs {
  margin-left: 8px;
  background: #60a5fa;
}

@media (max-width: 1199px) {
  .queue-panel__top {
    flex-wrap: wrap;
  }

  .queue-panel__top p {
    flex: 1 1 100%;
    min-height: 23px;
  }

  .queue-panel__stage {
    grid-template-columns: 250px minmax(0, 1fr);
  }

  .queue-panel__report {
    grid-column: 1 / -1;
  }
}

/* The longest line takes two rows here: the panel does not grow with it. */
@media (min-width: 768px) and (max-width: 919px) {
  .queue-panel__top p {
    min-height: 45px;
  }
}

@media (max-width: 767px) {
  .queue-hero {
    padding: var(--feature-hero-top) 0 44px;
  }

  .queue-hero__wrap {
    padding: 0 16px;
  }

  .queue-panel__top {
    gap: 10px 16px;
    padding: 12px 14px;
  }

  .queue-panel__top p {
    min-height: 92px;
  }

  .queue-panel__switch {
    flex: 1 1 auto;
    gap: 8px;
    font-size: 13px;
  }

  .queue-panel__switch :deep(.segments__button) {
    min-width: 40px;
    padding: 0 11px;
  }

  .queue-panel__stage {
    display: flex;
    flex-direction: column;
  }

  .queue-panel__queue {
    padding: 0 14px 12px;
  }

  .queue-panel__controls {
    flex-wrap: wrap;
  }

  .queue-panel__controls button {
    min-height: 44px;
  }

  .queue-panel__controls input {
    height: 44px;
  }

  .queue-panel__key {
    width: 100%;
  }
}
</style>
