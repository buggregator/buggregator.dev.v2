<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import McpLanes from '~/components/features/mcp/McpLanes.vue'
import { CODE, CODE_FILE, CODE_FIRST_LINE, EVIDENCE, evidenceText, LOG, type EvidenceId } from '~/data/mcp-demo'
import { seconds } from '~/shared/lib/mcp/correlation'

// What stands behind the picked claim: the payment on a time line, and the
// lines of the log or of the code, the proof marked.
const props = defineProps<{ evidence: EvidenceId, hasEvents: boolean }>()

const proof = computed(() => EVIDENCE[props.evidence])
const isCode = computed(() => proof.value.source === 'code')
const title = computed(() => (isCode.value ? 'What it read: the code' : 'What it read: the logs of both services'))
const isMarked = (id: number) => proof.value.marks.includes(id)
</script>

<template>
  <div class="proof" data-theme="dark">
    <h2 class="proof__title">{{ title }}</h2>
    <p class="sr-only" aria-live="polite">{{ evidenceText(evidence) }}</p>
    <McpLanes :has-events="hasEvents" :evidence="evidence" class="proof__lanes" />

    <div v-if="isCode" class="proof__code">
      <p>{{ CODE_FILE }}</p>
      <div v-for="(line, i) in CODE" :key="i" class="proof__line" :class="{ 'proof__line--marked': isMarked(CODE_FIRST_LINE + i) }">
        <span>{{ CODE_FIRST_LINE + i }}</span><code><CodeText v-if="line" :code="line" lang="php" /><template v-else>{{ ' ' }}</template></code>
      </div>
    </div>
    <ul v-else class="proof__log">
      <li v-for="(line, i) in LOG" :key="i" :class="{ 'proof__entry--marked': isMarked(i), 'proof__entry--error': line.level === 'error' }">
        <time>{{ seconds(line.ms) }}</time><span>{{ line.service }}</span><span>{{ line.text }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.proof {
  color: var(--text);
  padding: 18px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.proof__title {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.35;
}

.proof__lanes {
  margin-top: 12px;
}

.proof__log {
  margin: 14px 0 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--mcp-line);
  border-radius: 9px;
  list-style: none;
  background: var(--surface);
}

.proof__log li {
  display: grid;
  grid-template-columns: 58px 82px minmax(0, 1fr);
  gap: 10px;
  padding: 8px 12px;
  border-top: 1px solid var(--mcp-line);
  font-size: 14px;
  line-height: 1.45;
  color: var(--text);
}

.proof__log li:first-child {
  border-top: 0;
}

.proof__log time,
.proof__log time + span {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  line-height: 20px;
  color: var(--mcp-muted);
}

.proof__entry--error span:last-child {
  color: var(--err);
}

.proof__log .proof__entry--marked,
.proof__line--marked {
  scroll-margin: 80px 0 16px;
  background: var(--mcp-mark);
  font-weight: 500;
  color: var(--mcp-on-mark);
}

.proof__entry--marked span:last-child {
  color: inherit;
}

.proof__log .proof__entry--marked time,
.proof__log .proof__entry--marked time + span {
  font-weight: 400;
  color: inherit;
}

.proof__code {
  margin-top: 14px;
  padding-bottom: 8px;
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 9px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.62;
  color: theme('colors.code.text');
}

.proof__code p {
  margin-bottom: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid theme('colors.code.border');
  color: theme('colors.code.comment');
}

.proof__line {
  display: grid;
  grid-template-columns: 34px 1fr;
  gap: 8px;
  padding: 1px 12px;
}

.proof__line code {
  font-family: inherit;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.proof__line span {
  text-align: right;
  color: theme('colors.code.comment');
}

.proof__line--marked code :deep(span) {
  color: inherit;
}

.proof__line--marked span {
  color: inherit;
}

@media (max-width: 599px) {
  .proof {
    padding: 14px;
  }

  .proof__log li {
    grid-template-columns: 52px minmax(0, 1fr);
  }

  .proof__log li > :last-child {
    grid-column: 1 / -1;
  }
}
</style>
