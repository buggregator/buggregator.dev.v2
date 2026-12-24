<script setup lang="ts">
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import run from './inspector-run.json'
import { percent } from './lanes'
import { INSPECTOR_SAMPLES } from './samples'

// The same page of 20 orders sent by the Inspector SDK: 24 segments of a real
// run, [type, label, start ms, duration ms].
const DURATION_MS = 121.13
const FACTS = [
  { name: 'Duration', value: `${DURATION_MS} ms` },
  { name: 'Result', value: 'success', isGood: true },
  { name: 'Memory peak', value: '0.80 MB' },
  { name: 'Segments', value: run.length },
]

const steps = (run as Array<[string, string, number, number]>).map(([type, label, startMs, durationMs]) => ({
  tone: type === 'view' ? 'view' : label.includes('customers') ? 'repeat' : undefined,
  style: { marginLeft: percent(startMs, DURATION_MS), width: percent(durationMs, DURATION_MS) },
}))
</script>

<template>
  <div class="stairs">
    <div class="stairs__run">
      <dl>
        <div v-for="fact in FACTS" :key="fact.name"><dt>{{ fact.name }}</dt><dd :class="{ 'stairs__good': fact.isGood }">{{ fact.value }}</dd></div>
      </dl>
      <div class="stairs__steps" role="img" aria-label="24 segments: two queries, a call, the view, then 20 short queries one after another">
        <i v-for="(step, i) in steps" :key="i" :class="step.tone && `stairs__step--${step.tone}`" :style="step.style" />
      </div>
      <p><span><i />queries and calls</span><span><i class="stairs__step--view" />the view</span><span><i class="stairs__step--repeat" />20 queries for customers</span></p>
    </div>
    <CodeTabs :tabs="INSPECTOR_SAMPLES" label="Inspector SDK" />
  </div>
</template>

<style scoped>
.stairs {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 432px;
  gap: 24px;
  align-items: start;
}

.stairs__run {
  padding-bottom: 16px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--shadow-window);
}

.stairs dl {
  display: grid;
  grid-template-columns: repeat(4, auto);
  gap: 10px;
  justify-content: space-between;
  margin: 0;
  padding: 14px 20px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.stairs dt {
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-3);
}

.stairs dd {
  margin: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.6;
}

.stairs .stairs__good {
  color: theme('colors.ok.DEFAULT');
}

.stairs__steps {
  display: grid;
  gap: 3px;
  padding: 14px 20px 0;
}

.stairs i {
  display: block;
  min-width: 3px;
  height: 9px;
  border-radius: 2px;
  background: var(--ink-400);
}

.stairs .stairs__step--view { background: var(--blue-500); }
.stairs .stairs__step--repeat { background: var(--accent); }

.stairs p {
  display: flex;
  flex-wrap: wrap;
  gap: 0 16px;
  padding: 12px 20px 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-2);
}

.stairs p i {
  display: inline-block;
  width: 12px;
  margin-right: 6px;
}

@media (max-width: 999px) {
  .stairs {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 639px) {
  .stairs dl {
    grid-template-columns: repeat(2, auto);
  }
}
</style>
