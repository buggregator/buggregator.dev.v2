<script setup lang="ts">
import FeatureSwitch from '~/components/features/page/FeatureSwitch.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { jobPeaks, WORKER_ORDERS, workerStory, type WorkerOrder } from './worker'

// Three jobs of one worker: what each needed, and the peak it is shown with.
const FULL_MB = 42
const order = ref<WorkerOrder>('second')
const isReset = ref(false)
const jobs = computed(() => jobPeaks(order.value, isReset.value))
const story = computed(() => workerStory(order.value, isReset.value))
const height = (mb: number) => `${Math.max(2, mb / FULL_MB * 100)}%`
</script>

<template>
  <div class="worker">
    <div class="worker__controls">
      <div class="worker__order">
        <span aria-hidden="true">The export runs</span>
        <SegmentedButtons v-model="order" :options="WORKER_ORDERS" label="The export runs" />
      </div>
      <FeatureSwitch v-model="isReset"><span><code>memory_reset_peak_usage()</code> before each job</span></FeatureSwitch>
    </div>

    <ol class="worker__jobs">
      <li v-for="(job, i) in jobs" :key="i">
        <h3>{{ job.name }}</h3>
        <div class="worker__tank" aria-hidden="true">
          <i class="worker__needed" :style="{ height: height(job.needed) }" />
          <i class="worker__shown" :style="{ bottom: height(job.shown) }" />
        </div>
        <p :class="{ 'worker__foreign': job.isForeign }">
          <b>{{ job.shown.toFixed(2) }} MB</b>{{ job.isOwn ? 'its own peak' : `needed ${job.needed.toFixed(2)} MB` }}
        </p>
      </li>
    </ol>

    <p class="worker__key" aria-hidden="true"><span><i />what the job needed</span><span><i class="worker__key-shown" />the peak Inspector shows</span></p>
    <p class="worker__story" aria-live="polite">{{ story }}</p>
    <p class="worker__laravel">Laravel’s own <code>queue:work</code> resets the peak for you. A worker you wrote yourself does not, unless you add that line.</p>
  </div>
</template>

<style scoped>
.worker code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.88em;
  font-weight: 500;
  font-variant-ligatures: none;
  color: var(--text);
}

.worker__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 32px;
  align-items: center;
  margin-bottom: 22px;
}

.worker__controls :deep(.switch) {
  text-align: left;
}

.worker__order {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  align-items: center;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.worker__jobs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
  list-style: none;
}

.worker__jobs li {
  --job-padding: 20px;

  display: grid;
  grid-template-rows: auto 150px auto;
  gap: 10px;
  padding: 18px var(--job-padding) 16px;
}

.worker__jobs li + li {
  border-left: 1px solid theme('colors.landing-border');
}

.worker__jobs h3 {
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
}

.worker__tank {
  position: relative;
  border-bottom: 1px solid theme('colors.landing-border-hover');
}

.worker__needed {
  position: absolute;
  inset: auto 0 0;
  border-radius: 4px 4px 0 0;
  background: var(--action);
  transition: height 350ms cubic-bezier(0.2, 0.8, 0.3, 1);
}

/* From edge to edge of the job, so equal peaks make one line. */
.worker__shown {
  position: absolute;
  right: calc(-1px - var(--job-padding));
  left: calc(-1 * var(--job-padding));
  border-top: 2px dashed var(--accent);
  transition: bottom 350ms cubic-bezier(0.2, 0.8, 0.3, 1);
}

.worker__jobs p {
  font-size: 14px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.worker__jobs b {
  display: block;
  font-family: "JetBrains Mono", monospace;
  font-size: 21px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--text);
}

.worker__foreign b {
  color: var(--accent-text);
}

.worker__key {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  margin-top: 14px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.worker__key span {
  display: inline-flex;
  gap: 8px;
  align-items: center;
}

.worker__key i {
  width: 18px;
  height: 10px;
  border-radius: 2px;
  background: var(--action);
}

.worker__key .worker__key-shown {
  height: 0;
  border-top: 2px dashed var(--accent);
  border-radius: 0;
  background: none;
}

.worker__story {
  max-width: 48em;
  margin-top: 16px;
  line-height: 1.6;
  color: var(--text);
}

.worker__laravel {
  max-width: 40em;
  margin-top: 12px;
  font-size: 17px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 599px) {
  .worker__order,
  .worker__order :deep(.segments) {
    width: 100%;
  }

  .worker__order :deep(.segments__button) {
    flex: 1;
    padding: 0 8px;
  }

  .worker__jobs li {
    --job-padding: 10px;

    grid-template-rows: 62px 120px auto;
    padding: 14px var(--job-padding);
  }

  .worker__jobs h3 {
    font-size: 12px;
  }

  .worker__jobs p {
    font-size: 13px;
  }

  .worker__jobs b {
    font-size: 15px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .worker__needed,
  .worker__shown {
    transition: none;
  }
}
</style>
