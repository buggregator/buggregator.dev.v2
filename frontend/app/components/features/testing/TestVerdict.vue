<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { TIMES_ICON } from '~/components/features/testing/testing-icons'
import { seconds, type Verdict } from '~/shared/lib/testing/run'

// The result line above the test. The running clock is not read out.
const props = defineProps<{ verdict: Verdict, isRunning: boolean, clock: number }>()

const LOOK = {
  running: { icon: { name: 'clock' }, word: 'Running' },
  passed: { icon: { name: 'check' }, word: 'Passed' },
  failed: { icon: { svg: TIMES_ICON }, word: 'Failed' },
} as const
const state = computed(() => (props.isRunning ? 'running' : props.verdict.state))
</script>

<template>
  <div class="verdict">
    <p class="verdict__line" aria-live="polite" aria-atomic="true">
      <span class="verdict__mark" :class="`verdict__mark--${state}`"><FeatureIcon v-bind="LOOK[state].icon" />{{ LOOK[state].word }}</span>
      <span v-if="!isRunning"><b>{{ verdict.strong }}</b> {{ verdict.text }}</span>
    </p>
    <span v-if="isRunning" class="verdict__clock" aria-hidden="true">{{ seconds(clock) }}</span>
  </div>
</template>

<style scoped>
.verdict {
  display: flex;
  gap: 14px;
  align-items: center;
  min-height: 62px;
  padding: 9px 16px;
  border-bottom: 1px solid theme('colors.landing-border');
  font-size: 15.5px;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.verdict__line {
  display: flex;
  gap: 14px;
  align-items: center;
}

.verdict b {
  font-weight: 700;
  color: var(--text);
}

.verdict__mark {
  display: inline-flex;
  flex: none;
  gap: 7px;
  align-items: center;
  padding: 5px 11px;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}

.verdict__mark--passed { background: var(--ok-line); }
.verdict__mark--failed { background: var(--err-line); }
.verdict__mark--running { background: var(--info-line); }

.verdict__clock {
  font-variant-numeric: tabular-nums;
}

/* Two lines of the result. */
@media (max-width: 1199px) {
  .verdict {
    min-height: 66px;
  }
}

@media (max-width: 599px) {
  /* Room for the longest result, so the page does not jump after a run. */
  .verdict {
    align-items: flex-start;
    min-height: 153px;
  }

  .verdict__line {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .verdict__clock {
    margin-top: 5px;
  }
}
</style>
