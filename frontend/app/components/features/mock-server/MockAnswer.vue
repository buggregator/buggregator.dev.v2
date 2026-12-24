<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import StatusCode from '~/components/features/page/StatusCode.vue'
import type { MockAnswer } from '~/shared/lib/mock/answer'

// What the app gets back. `ruleNumber` 0: no rule matched.
const props = defineProps<{ answer: MockAnswer, ruleNumber: number, delayMs: number }>()

const origin = computed(() => {
  if (!props.ruleNumber) return 'no rule matched'
  return `from rule ${props.ruleNumber}${props.delayMs ? `, after ${props.delayMs / 1000} s` : ''}`
})
</script>

<template>
  <div class="mock-answer" aria-live="polite">
    <p><span>and gets</span><StatusCode class="mock-answer__status" :status="answer.status" /><span>{{ origin }}</span></p>
    <pre><CodeText :code="answer.body" lang="json" /></pre>
  </div>
</template>

<style scoped>
.mock-answer {
  margin-top: 14px;
  padding-top: 13px;
  border-top: 1px solid var(--line);
}

.mock-answer p {
  display: flex;
  gap: 10px;
  align-items: center;
  font-size: 14px;
  color: var(--text-3);
}

.mock-answer__status {
  font-size: 13px;
  line-height: 22px;
}

.mock-answer pre {
  min-height: 52px;
  margin: 0;
  padding-top: 9px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-variant-ligatures: none;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: var(--text);
}
</style>
