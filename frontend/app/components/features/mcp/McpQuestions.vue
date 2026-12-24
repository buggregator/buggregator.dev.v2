<script setup lang="ts">
import McpExchange from '~/components/features/mcp/McpExchange.vue'
import { PLAIN_QUESTIONS } from '~/data/mcp-demo'

// Questions in plain words, and what goes over the wire for each.
const current = ref(0)
const question = computed(() => PLAIN_QUESTIONS[current.value]!)
</script>

<template>
  <div class="questions">
    <ul class="questions__list" aria-label="Questions">
      <li v-for="(q, i) in PLAIN_QUESTIONS" :key="q.text">
        <button type="button" class="questions__question" :aria-pressed="current === i" @click="current = i">{{ q.text }}</button>
      </li>
    </ul>
    <div class="questions__exchange" aria-live="polite">
      <McpExchange title="asks" :parts="question.calls.map(({ tool, input }) => ({ tool, value: input }))" />
      <McpExchange title="gets, shortened" :parts="[{ value: question.answer }]" />
    </div>
  </div>
</template>

<style scoped>
.questions {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: 28px;
  align-items: start;
}

.questions__list {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.questions__question {
  width: 100%;
  padding: 16px 18px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px 14px 14px 4px;
  background: theme('colors.landing-surface');
  font-size: 17px;
  font-weight: 500;
  line-height: 1.45;
  text-align: left;
  color: theme('colors.code.text');
}

.questions__question:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.questions__question[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  color: #fff;
}

.questions__question:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.questions__exchange {
  display: grid;
  gap: 12px;
}

@media (max-width: 899px) {
  .questions {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 599px) {
  .questions__question {
    font-size: 16px;
  }
}
</style>
