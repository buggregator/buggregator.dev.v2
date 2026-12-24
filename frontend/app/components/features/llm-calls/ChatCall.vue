<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import CallLabel from '~/components/features/llm-calls/CallLabel.vue'
import ChatCallDetails from '~/components/features/llm-calls/ChatCallDetails.vue'
import ModelName from '~/components/features/llm-calls/ModelName.vue'
import { MODEL } from '~/data/llm-calls-demo'
import { splitAtWord, toolResult, type Turn } from '~/shared/lib/llm/chat'
import { formatCost, formatCount, formatMs } from '~/shared/lib/llm/format'

// One call at its place in the chat: a row to open, then the tool it asked
// for with the result, its error or its answer.
const props = defineProps<{
  turn: Turn
  turns: Turn[]
  // The word in a tool's result that explains the selected answer.
  word: string
}>()
const isOpen = defineModel<boolean>('open', { required: true })

const detailsId = useId()
const result = computed(() => splitAtWord(toolResult(props.turns, props.turn.number), props.word))
const numbers = computed(() => {
  const { input, output, cost, ms } = props.turn
  return input === null ? formatMs(ms) : `${formatCount(input)} / ${formatCount(output)} tok · ${formatCost(cost)} · ${formatMs(ms)}`
})
</script>

<template>
  <div>
    <button
      type="button"
      class="chat-call"
      :data-call="turn.number"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? detailsId : undefined"
      @click="isOpen = !isOpen"
    >
      <b class="chat-call__number"><span class="sr-only">Call </span>#{{ turn.number }}</b>
      <ModelName provider="openai" :model="MODEL" class="chat-call__model" />
      <CallLabel v-if="turn.link === 'retry'">retry of #{{ turn.number - 1 }}</CallLabel>
      <CallLabel v-if="turn.error" tone="error">error {{ turn.status }}</CallLabel>
      <span class="chat-call__line" />
      <span class="chat-call__numbers">{{ numbers }}</span>
      <FeatureIcon name="chevron-right" class="chat-call__chevron" />
    </button>
    <ChatCallDetails v-if="isOpen" :id="detailsId" :turn="turn" :turns="turns" />
    <div v-for="tool in turn.tools" :key="tool.name" class="chat-call__tool">
      <b>{{ tool.name }}</b> {{ tool.args }}
      <div>→ {{ result.before }}<mark v-if="result.word">{{ result.word }}</mark>{{ result.after }}</div>
    </div>
    <p v-if="turn.error" class="chat-call__error">{{ turn.error }}</p>
    <p v-for="text in turn.text" :key="text" class="chat-call__answer">{{ text }}</p>
  </div>
</template>

<style scoped>
.chat-call {
  --icon-size: 14px;

  display: flex;
  gap: 8px;
  align-items: center;
  width: calc(100% + 16px);
  min-height: 32px;
  margin: 6px -8px 0;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 13px;
  text-align: left;
  color: var(--a-muted);
}

.chat-call:hover {
  background: var(--surface-2);
}

.chat-call[aria-expanded="true"] {
  background: var(--info-bg);
  box-shadow: inset 3px 0 0 var(--link);
}

.chat-call:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.chat-call__number {
  font-family: "JetBrains Mono", monospace;
  font-weight: 600;
  color: var(--text);
}

.chat-call__model {
  font-weight: 500;
  color: var(--text);
}

.chat-call__line {
  flex: 1;
  min-width: 10px;
  border-top: 1px solid var(--a-line);
}

.chat-call__numbers {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  white-space: nowrap;
}

.chat-call__chevron {
  transition: transform 150ms ease;
}

.chat-call[aria-expanded="true"] .chat-call__chevron {
  transform: rotate(90deg);
}

.chat-call__tool,
.chat-call__error {
  margin-top: 3px;
  padding: 8px 13px;
  border: 1px solid var(--a-line);
  border-radius: 7px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.65;
  color: var(--a-text);
  overflow-wrap: anywhere;
}

.chat-call__tool b {
  font-weight: 600;
  color: var(--text);
}

.chat-call__tool div {
  color: var(--a-muted);
}

.chat-call__tool mark {
  margin: 0 -4px;
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--accent);
  font-weight: 600;
  color: var(--on-accent);
}

.chat-call__error {
  border-color: var(--a-error-line);
  background: var(--a-error-bg);
  line-height: 1.6;
  color: var(--err);
}

.chat-call__answer {
  margin: 4px 0;
  font-size: 15px;
  line-height: 1.55;
  color: var(--a-text);
}

@media (max-width: 599px) {
  .chat-call {
    flex-wrap: wrap;
    gap: 2px 8px;
    min-height: 44px;
  }

  .chat-call__line {
    display: none;
  }

  .chat-call__numbers {
    order: 3;
    flex-basis: 100%;
    font-size: 12px;
  }

  .chat-call__chevron {
    margin-left: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .chat-call__chevron {
    transition: none;
  }
}
</style>
