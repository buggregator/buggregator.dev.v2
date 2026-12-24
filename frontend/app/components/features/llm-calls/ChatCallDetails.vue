<script setup lang="ts">
import { SYSTEM_PROMPT, TEMPERATURE, TOOL_COUNT } from '~/data/llm-calls-demo'
import { sentMessages, type Turn } from '~/shared/lib/llm/chat'
import { formatCount } from '~/shared/lib/llm/format'

// An opened call: all it sent, its tokens and settings.
const props = defineProps<{ turn: Turn, turns: Turn[] }>()

const messages = computed(() => sentMessages(props.turns, props.turn.number, SYSTEM_PROMPT))
const biggest = computed(() => Math.max(...props.turns.map(t => t.input ?? 0)))
// A few tokens still show as a short bar.
const width = (tokens: number | null) => `${Math.max(3, ((tokens ?? 0) / biggest.value) * 100)}%`
</script>

<template>
  <div class="call-details">
    <div>
      <h4>Sent: {{ messages.length }} messages, {{ TOOL_COUNT }} tools</h4>
      <ol>
        <li v-for="(message, i) in messages" :key="i">
          <span class="call-details__role">{{ message.role }}</span>
          <span class="call-details__text" :title="message.text">{{ message.text }}</span>
        </li>
      </ol>
    </div>
    <div v-if="turn.input === null">
      <h4>No answer</h4>
      <p>Status <b>{{ turn.status }}</b>. The app sent the same request again.</p>
    </div>
    <div v-else>
      <h4>Tokens</h4>
      <p>Input <b>{{ formatCount(turn.input) }}</b></p>
      <div class="call-details__bar" :style="{ width: width(turn.input) }" />
      <p>Output <b>{{ formatCount(turn.output) }}</b></p>
      <div class="call-details__bar call-details__bar--output" :style="{ width: width(turn.output) }" />
      <p>Finish reason <b>{{ turn.finish }}</b>, temperature <b>{{ TEMPERATURE }}</b></p>
    </div>
  </div>
</template>

<style scoped>
.call-details {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 24px;
  margin: 0 -8px 8px;
  padding: 12px 14px 14px;
  border: 1px solid var(--a-input);
  border-top: 0;
  border-radius: 0 0 7px 7px;
  background: var(--surface);
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--a-text);
}

.call-details h4 {
  margin-bottom: 5px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.35;
}

.call-details ol {
  margin: 0;
  padding: 0;
  font-size: 13px;
  list-style: none;
}

.call-details li {
  display: flex;
  gap: 8px;
}

.call-details__role {
  flex: none;
  width: 72px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--a-muted);
}

.call-details__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.call-details p {
  color: var(--a-muted);
}

.call-details p b {
  font-weight: 500;
  color: var(--text);
}

.call-details__bar {
  height: 9px;
  margin: 3px 0 8px;
  border-radius: 3px;
  background: var(--a-input);
}

.call-details__bar--output {
  background: var(--a-output);
}

@media (max-width: 599px) {
  .call-details {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
