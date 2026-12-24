<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { QueueJob } from './queue-run'

// Anna's job in Buggregator. Empty until its attempt ends: that is how the
// product behaves.
defineProps<{ job: QueueJob, isDone: boolean }>()
</script>

<template>
  <div class="job-report">
    <div class="job-report__head"><b>Buggregator</b><span>Queues</span></div>
    <div class="job-report__body">
      <div v-if="isDone">
        <p class="job-report__name"><b>SendSignInCode</b><span><FeatureIcon name="check" />Done</span></p>
        <p class="job-report__class">App\Jobs\SendSignInCode</p>
        <dl>
          <div class="job-report__waited"><dt>waited in the queue</dt><dd>{{ (job.waitedMs / 1000).toFixed(1) }} s</dd></div>
          <div><dt>last attempt took</dt><dd>{{ job.ranMs }} ms</dd></div>
          <div><dt>attempts</dt><dd>1</dd></div>
        </dl>
        <p class="job-report__from">Dispatched from <code>/login/code</code></p>
      </div>
      <p v-else class="job-report__empty">Anna’s job is not here yet. An attempt arrives when it ends.</p>
    </div>
  </div>
</template>

<style scoped>
.job-report {
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--line);
  background: var(--surface);
}

.job-report__head {
  display: flex;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 1px solid var(--line);
  font-size: 13.5px;
  line-height: 40px;
}

.job-report__head b {
  font-weight: 600;
}

.job-report__head span {
  color: var(--text-3);
}

.job-report__body {
  display: grid;
  flex: 1;
  align-items: start;
  padding: 14px;
}

.job-report__empty {
  display: grid;
  place-items: center;
  height: 100%;
  padding: 20px;
  border: 1.5px dashed var(--line-strong);
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.6;
  text-align: center;
  color: var(--text-3);
}

.job-report__name {
  --icon-size: 14px;

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
}

.job-report__name b {
  font-weight: 500;
}

.job-report__name span:not(.feature-icon) {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  padding: 2px 7px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  color: theme('colors.ok.DEFAULT');
}

.job-report__class {
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-3);
}

.job-report dl {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin: 14px 0;
}

.job-report dl div {
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-end;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--bg);
}

.job-report dt {
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-3);
}

.job-report dd {
  margin: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 17px;
  font-weight: 500;
  line-height: 1.4;
}

.job-report dl .job-report__waited {
  grid-column: 1 / -1;
  border-color: theme('colors.hot.DEFAULT');
}

.job-report__waited dd {
  font-size: 34px;
  letter-spacing: -0.03em;
  color: theme('colors.hot.DEFAULT');
}

.job-report__from {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-3);
}

.job-report__from code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
  color: var(--text-2);
}

@media (max-width: 1199px) {
  .job-report {
    border-top: 1px solid var(--line);
    border-left: 0;
  }

  .job-report__body {
    min-height: 196px;
  }
}

@media (min-width: 768px) and (max-width: 1199px) {
  .job-report dl {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin: 12px 0;
  }

  .job-report dl .job-report__waited {
    grid-column: auto;
  }

  .job-report__waited dd {
    font-size: 26px;
    line-height: 1.1;
  }
}

@media (max-width: 767px) {
  .job-report__body {
    min-height: 284px;
  }
}
</style>
