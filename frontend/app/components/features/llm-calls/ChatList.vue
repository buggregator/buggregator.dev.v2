<script setup lang="ts">
import CallLabel from '~/components/features/llm-calls/CallLabel.vue'
import ModelName from '~/components/features/llm-calls/ModelName.vue'
import type { ChatRow } from '~/data/llm-calls-demo'
import { formatCost, formatCount } from '~/shared/lib/llm/format'

// The list of chats: how each began, how it ended, what it took. The roles
// keep it a table for screen readers although it is laid out as a grid.
defineProps<{ chats: ChatRow[] }>()

const tokens = (c: ChatRow) => (c.unknownTokens === c.calls ? '–' : `${formatCount(c.input)} / ${formatCount(c.output)}`)
const problem = (c: ChatRow) => (c.calls > 1 ? `${c.errors} failed` : `error ${c.status}`)
</script>

<template>
  <div class="chat-list" role="table" aria-label="Chats in Buggregator">
    <div class="chat-list__row chat-list__row--head" role="row">
      <span role="columnheader">First prompt / last answer</span>
      <span role="columnheader">Calls</span>
      <span role="columnheader">Model</span>
      <span role="columnheader">Tokens</span>
      <span role="columnheader">Cost</span>
      <span role="columnheader">Result</span>
    </div>
    <div v-for="chat in chats" :key="chat.prompt" class="chat-list__row" role="row">
      <div role="cell" class="chat-list__texts"><p>{{ chat.prompt }}</p><p>{{ chat.answer }}</p></div>
      <span role="cell" class="chat-list__number chat-list__wide">{{ chat.calls }}</span>
      <span role="cell" class="chat-list__model"><ModelName :provider="chat.provider" :model="chat.model" /></span>
      <span role="cell" class="chat-list__number">{{ tokens(chat) }}</span>
      <span role="cell" class="chat-list__number chat-list__wide">{{ formatCost(chat.cost) }}</span>
      <span role="cell">
        <CallLabel v-if="chat.errors" tone="error">{{ problem(chat) }}</CallLabel>
        <CallLabel v-else :tone="chat.finish === 'length' ? 'warning' : undefined">{{ chat.finish }}</CallLabel>
      </span>
    </div>
  </div>
</template>

<style scoped>
.chat-list {
  overflow: hidden;
  border: 1px solid var(--a-line);
  border-radius: 12px;
  background: var(--a-bg);
}

.chat-list__row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 60px 190px 110px 100px 120px;
  gap: 14px;
  align-items: center;
  padding: 11px 18px;
  font-size: 14.5px;
  line-height: 1.4;
}

.chat-list__row + .chat-list__row {
  border-top: 1px solid var(--a-line);
}

.chat-list__row--head {
  background: var(--a-card);
  font-size: 13px;
  color: var(--a-muted);
}

.chat-list__texts p {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat-list__texts p + p {
  font-size: 13.5px;
  color: var(--a-muted);
}

.chat-list__model {
  font-size: 14px;
}

.chat-list__number {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  white-space: nowrap;
}

@media (max-width: 1199px) {
  .chat-list__row {
    grid-template-columns: minmax(0, 1fr) 44px 170px 100px 90px 116px;
  }
}

@media (max-width: 899px) {
  .chat-list__row {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 4px 12px;
  }

  .chat-list__row--head,
  .chat-list__wide {
    display: none;
  }

  .chat-list__model {
    grid-column: 1;
    font-size: 13px;
    color: var(--a-muted);
  }
}
</style>
