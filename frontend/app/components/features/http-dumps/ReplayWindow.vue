<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { CAPTURED_AT, REPLAY_CHOICES } from '~/data/http-dumps-demo'
import ReplayBody from './ReplayBody.vue'
import ReplayHeaders from './ReplayHeaders.vue'
import StatusCode from '~/components/features/page/StatusCode.vue'
import type { useReplay } from './useReplay'

// The replay dialog of the app, with four examples and two handlers.
const props = defineProps<{ replay: ReturnType<typeof useReplay> }>()
// eslint-disable-next-line vue/no-setup-props-destructure -- refs and functions, the object never changes
const { body, kind, hasSignature, fits, isFixed, answer, choose, edit, send, setHandler } = props.replay

const HANDLERS = [{ value: false, label: 'With the bug' }, { value: true, label: 'Fixed' }] as const
</script>

<template>
  <div data-theme="dark" class="replay">
    <div class="replay__head">
      <h2>Replay the request</h2>
      <span>from the payment provider, captured at {{ CAPTURED_AT }}</span>
    </div>
    <p class="replay__address"><b>POST</b><span>http://127.0.0.1:3000/webhooks/payments</span></p>
    <div class="replay__choices" role="group" aria-label="What to change">
      <button v-for="choice in REPLAY_CHOICES" :key="choice.kind" type="button" :aria-pressed="kind === choice.kind" @click="choose(choice)">
        {{ choice.label }}
      </button>
    </div>
    <ReplayHeaders :has-signature="hasSignature" :fits="fits" />
    <ReplayBody :body="body" :has-signature="hasSignature" @edit="edit" />
    <div class="replay__send">
      <div class="replay__handler">
        <span>Your handler</span>
        <SegmentedButtons :model-value="isFixed" :options="HANDLERS" label="Your handler" @update:model-value="setHandler" />
      </div>
      <button type="button" class="replay__button" @click="send">Send again</button>
    </div>
    <div class="replay__answer" aria-live="polite">
      <StatusCode :status="answer.status" /><code><CodeText :code="answer.body" lang="json" /></code>
      <p>{{ answer.comment }}</p>
    </div>
  </div>
</template>

<style scoped>
.replay {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--shadow-window);
  color: var(--text);
}

.replay__head {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding: 11px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.replay__head h2 {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
}

.replay__head span {
  font-size: 13px;
  color: var(--text-3);
}

.replay__address {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 14px 18px 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-weight: 500;
}

.replay__address b {
  padding: 0 9px;
  border-radius: 7px;
  background: var(--info-bg);
  font-weight: 600;
  line-height: 36px;
  color: var(--link);
}

.replay__address span {
  flex: 1;
  min-width: 0;
  padding: 0 12px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--code-bg);
  line-height: 34px;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--text);
}

.replay__choices {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 18px 4px;
}

.replay__choices button {
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid var(--line-strong);
  border-radius: 8px;
  background: var(--surface-2);
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-2);
}

.replay__choices button:hover {
  background: var(--line);
  color: var(--text);
}

.replay__choices button[aria-pressed="true"] {
  border-color: var(--action);
  background: var(--info-bg);
  box-shadow: inset 0 0 0 1px var(--action);
  font-weight: 600;
  color: var(--text);
}

.replay__choices button:focus-visible,
.replay__button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.replay__send,
.replay__handler {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}

.replay__send {
  flex-wrap: wrap;
  padding: 14px 18px;
}

.replay__handler {
  font-size: 14px;
  color: var(--text-3);
}

.replay__button {
  min-height: 44px;
  padding: 0 20px;
  border-radius: 12px;
  background: theme('colors.accent.strong');
  font-size: 14px;
  font-weight: 500;
  transition: background-color 150ms ease;
}

.replay__button:hover {
  background: theme('colors.accent.strong-hover');
}

.replay__button:active {
  background: theme('colors.accent.strong-press');
}

.replay__answer {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 4px 14px;
  align-content: start;
  min-height: 116px;
  padding: 14px 18px 16px;
  border-top: 1px solid var(--line);
  background: var(--code-bg);
}

.replay__answer :deep(.status),
.replay__answer code {
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  line-height: 24px;
}

.replay__answer code {
  overflow-wrap: anywhere;
  color: var(--text);
}

.replay__answer p {
  grid-column: 1 / -1;
  margin-top: 4px;
  font-size: 15.5px;
  font-weight: 500;
  line-height: 1.5;
}

@media (max-width: 767px) {
  .replay__head {
    padding: 10px 14px;
  }

  .replay__head span {
    display: none;
  }

  .replay__address {
    padding: 12px 14px 0;
  }

  .replay__address span {
    font-size: 12.5px;
  }

  .replay__choices {
    gap: 6px;
    padding: 10px 14px 2px;
  }

  .replay__choices button {
    flex: 1 1 40%;
    min-height: 44px;
  }

  .replay__send {
    padding: 12px 14px;
  }

  .replay__handler,
  .replay__button {
    width: 100%;
  }

  .replay__answer {
    min-height: 164px;
    padding: 12px 14px 14px;
  }
}
</style>
