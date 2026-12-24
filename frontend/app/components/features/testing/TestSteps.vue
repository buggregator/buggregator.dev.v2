<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { TIMES_ICON } from '~/components/features/testing/testing-icons'
import type { RunStep, StepState } from '~/shared/lib/testing/run'

// The lines of the test, each with its state. The last one can be deleted.
defineProps<{ steps: RunStep[], hasCheck: boolean, canEdit: boolean }>()
defineEmits<{ toggle: [] }>()

const WORDS: Record<StepState, string> = {
  passed: 'passed',
  failed: 'failed',
  now: 'running',
  waiting: 'not run',
  deleted: 'deleted',
}
</script>

<template>
  <ol class="steps" aria-label="The test">
    <li v-for="(step, i) in steps" :key="step.code" class="steps__line" :class="`steps__line--${step.state}`">
      <FeatureIcon v-if="step.state === 'passed'" name="check" class="steps__passed" />
      <FeatureIcon v-else-if="step.state === 'failed'" :svg="TIMES_ICON" />
      <span v-else class="steps__dot" aria-hidden="true" />
      <code><CodeText :code="step.code" lang="js" /><span class="sr-only">, {{ WORDS[step.state] }}</span></code>
      <span class="steps__time">{{ step.time }}</span>
      <button v-if="canEdit && i === steps.length - 1" type="button" class="steps__edit" @click="$emit('toggle')">
        {{ hasCheck ? 'Delete this line' : 'Put the line back' }}
      </button>
    </li>
  </ol>
</template>

<style scoped>
.steps {
  display: grid;
  align-content: space-evenly;
  margin: 0;
  padding: 8px 0;
  border-right: 1px solid theme('colors.landing-border');
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-variant-ligatures: none;
  line-height: 1.55;
  color: theme('colors.code.text');
  list-style: none;
}

.steps__line {
  --icon-size: 18px;

  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) 64px;
  gap: 12px;
  align-items: center;
  min-height: 44px;
  padding: 6px 16px;
  transition: background-color 150ms ease;
}

.steps__line code {
  font: inherit;
  overflow-wrap: anywhere;
}

.steps__time {
  font-size: 12.5px;
  text-align: right;
  color: theme('colors.code.comment');
}

.steps__passed {
  color: theme('colors.ok.DEFAULT');
}

.steps__dot {
  width: 12px;
  height: 12px;
  margin: 3px;
  border: 2px solid var(--text-3);
  border-radius: 50%;
}

.steps__line--waiting {
  color: theme('colors.code.comment');
}

.steps__line--now {
  background: var(--info-bg);
}

.steps__line--now .steps__dot {
  border-color: theme('colors.accent.DEFAULT');
  border-right-color: transparent;
  animation: steps-spin 700ms linear infinite;
}

.steps__line--failed {
  background: var(--err-bg);
  color: var(--text);
}

.steps__line--failed .steps__time {
  color: var(--err);
}

.steps__line:is(.steps__line--deleted, .steps__line--waiting) code :deep(span) {
  color: inherit;
}

.steps__line--deleted code {
  text-decoration: line-through;
  color: theme('colors.code.comment');
}

.steps__edit {
  grid-column: 2 / -1;
  justify-self: start;
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 7px;
  background: theme('colors.landing-surface');
  font-family: "DM Sans", sans-serif;
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
}

.steps__edit:hover {
  background: theme('colors.landing-elevated');
}

.steps__edit:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

@keyframes steps-spin {
  to { transform: rotate(1turn); }
}

@media (max-width: 899px) {
  .steps {
    border-right: 0;
  }
}

@media (max-width: 767px) {
  .steps__edit {
    min-height: 44px;
  }
}

@media (max-width: 599px) {
  .steps__line {
    grid-template-columns: 20px minmax(0, 1fr) 52px;
    gap: 10px;
    padding: 6px 12px;
    font-size: 13px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .steps__line--now .steps__dot {
    animation: none;
  }
}
</style>
