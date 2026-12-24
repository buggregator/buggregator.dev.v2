<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import ChatCall from '~/components/features/llm-calls/ChatCall.vue'
import RichLine from '~/components/features/page/RichLine.vue'
import type { Explanation, LlmDemo } from '~/data/llm-calls-demo'
import { chatTotals } from '~/shared/lib/llm/chat'
import { formatCost, formatCount, formatMs } from '~/shared/lib/llm/format'

// The same chat in Buggregator: every call at its place. The calls behind
// the selected answer stay bright, the others step back.
const props = defineProps<{ chat: LlmDemo['chat'], explanation: Explanation }>()
const openCall = defineModel<number | null>('openCall', { required: true })

const totals = chatTotals(props.chat.turns)
const isBehind = (number: number) => props.explanation.calls.includes(number)
</script>

<template>
  <div class="app-chat" data-theme="dark">
    <div class="app-chat__totals">
      <span>{{ totals.calls }} <small>calls, {{ totals.failed }} failed</small></span>
      <span>{{ formatCount(totals.input) }} / {{ formatCount(totals.output) }} <small>tokens in / out</small></span>
      <span>{{ formatCost(totals.cost) }} <small>estimate</small></span>
      <span>{{ formatMs(chat.tookMs) }}</span>
    </div>
    <p class="app-chat__why" aria-live="polite"><FeatureIcon name="search" /><RichLine :text="explanation.text" /></p>
    <div class="app-chat__calls">
      <div v-for="turn in chat.turns" :key="turn.number" class="app-chat__turn" :class="{ 'app-chat__turn--aside': !isBehind(turn.number) }">
        <template v-if="turn.link !== 'retry'">
          <p v-for="text in turn.user" :key="text" class="app-chat__user"><small>user</small>{{ text }}</p>
        </template>
        <ChatCall
          :turn="turn"
          :turns="chat.turns"
          :word="isBehind(turn.number) ? explanation.word : ''"
          :open="openCall === turn.number"
          @update:open="openCall = $event ? turn.number : null"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-chat {
  overflow: hidden;
  border-radius: 14px;
  background: var(--a-bg);
  color: var(--text);
  box-shadow: 0 0 0 1px var(--line), var(--shadow-window);
}

.app-chat__totals {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 20px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--a-line);
  background: var(--a-card);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  font-variant-ligatures: none;
  line-height: 1.6;
}

.app-chat__totals small {
  font-family: "DM Sans", sans-serif;
  font-size: 13px;
  font-weight: 400;
  color: var(--a-muted);
}

.app-chat__why {
  --icon-size: 20px;

  display: flex;
  gap: 12px;
  align-items: flex-start;
  min-height: 69px;
  padding: 12px 18px;
  border-bottom: 1px solid var(--a-line);
  background: var(--a-note);
  font-size: 15px;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.app-chat__why > :first-child {
  margin-top: 1px;
  color: var(--accent-text);
}

.app-chat__calls {
  padding: 8px 18px 18px;
}

.app-chat__turn {
  transition: opacity 200ms ease;
}

.app-chat__turn--aside {
  opacity: 0.7;
}

.app-chat__turn--aside:is(:hover, :focus-within) {
  opacity: 1;
}

.app-chat__user {
  margin: 12px 0 6px;
  padding: 9px 13px;
  border: 1px solid var(--a-line);
  border-radius: 7px;
  font-size: 14.5px;
  line-height: 1.45;
  color: var(--a-text);
}

.app-chat__user small {
  margin-right: 9px;
  padding: 1px 6px;
  border: 1px solid var(--a-tag-line);
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  color: var(--a-muted);
}

@media (max-width: 899px) {
  .app-chat__why {
    display: none;
  }
}

@media (max-width: 599px) {
  .app-chat__totals {
    padding: 10px 12px;
  }

  .app-chat__calls {
    padding: 4px 12px 14px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .app-chat__turn {
    transition: none;
  }
}
</style>
