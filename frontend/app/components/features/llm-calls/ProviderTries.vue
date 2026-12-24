<script setup lang="ts">
import CallLabel from '~/components/features/llm-calls/CallLabel.vue'
import type { Failure } from '~/data/llm-calls-demo'
import { formatMs } from '~/shared/lib/llm/format'

// The tries of one failed call on a time axis, then what the app got.
const props = defineProps<{ failure: Failure }>()

const share = (seconds: number) => `${(seconds / props.failure.scaleSeconds) * 100}%`
const when = ({ at, ms, error, status }: Failure['tries'][number]) => {
  if (!error) return `status ${status}`
  return ms > 1000 ? formatMs(ms) : `at ${at.toFixed(2)} s`
}
</script>

<template>
  <div>
    <div class="tries">
      <div v-for="(attempt, i) in failure.tries" :key="i" class="tries__try">
        <b>#{{ i + 1 }}</b>
        <span class="tries__labels">
          <CallLabel v-if="attempt.error" tone="error">{{ attempt.status ? `error ${attempt.status}` : 'no answer' }}</CallLabel>
          <CallLabel v-else tone="warning">{{ attempt.finish }}</CallLabel>
          <CallLabel v-if="i">retry of #{{ i }}</CallLabel>
        </span>
        <span class="tries__when">{{ when(attempt) }}</span>
        <span class="tries__track" aria-hidden="true">
          <i :class="{ 'tries__fine': !attempt.error }" :style="{ left: share(attempt.at), width: share(attempt.ms / 1000) }" />
        </span>
      </div>
      <div class="tries__axis"><span>0 s</span><span>{{ failure.scaleSeconds }} s</span></div>
    </div>
    <p class="tries__exception"><b>{{ failure.exception.name }}</b> {{ failure.exception.message }}</p>
  </div>
</template>

<style scoped>
.tries {
  padding: 16px 18px 10px;
  border: 1px solid var(--a-line);
  border-radius: 12px;
  background: var(--a-bg);
  font-size: 13px;
}

.tries__try {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 2px 10px;
  align-items: center;
  margin-bottom: 14px;
}

.tries__try b,
.tries__when,
.tries__axis {
  font-family: "JetBrains Mono", monospace;
}

.tries__try b {
  font-weight: 600;
}

.tries__labels {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.tries__when {
  font-size: 12.5px;
  color: var(--a-muted);
}

.tries__track {
  position: relative;
  grid-column: 1 / -1;
  height: 12px;
  border-radius: 3px;
  background: var(--a-card);
}

.tries__track i {
  position: absolute;
  top: 0;
  min-width: 4px;
  height: 12px;
  border-radius: 3px;
  background: var(--err);
}

.tries__track .tries__fine {
  background: var(--a-input);
}

.tries__axis {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  line-height: 1.6;
  color: var(--a-muted);
}

.tries__exception {
  margin-top: 12px;
  padding: 10px 14px;
  border: 1px solid theme('colors.code.border');
  border-radius: 8px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  line-height: 1.6;
  color: theme('colors.code.text');
  overflow-wrap: anywhere;
}

.tries__exception b {
  font-weight: 500;
  color: var(--a-error);
}
</style>
