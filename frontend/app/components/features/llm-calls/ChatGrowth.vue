<script setup lang="ts">
import GrowthChart from '~/components/features/llm-calls/GrowthChart.vue'
import { formatCount } from '~/shared/lib/llm/format'
import { growthTotals, type GrowthCall } from '~/shared/lib/llm/growth'

// A chat of 20 questions: move the slider and see what the app sent in all.
const props = defineProps<{ calls: GrowthCall[] }>()

const count = ref(props.calls.length)
const totals = computed(() => growthTotals(props.calls, count.value))
const inputId = useId()
</script>

<template>
  <div class="chat-growth">
    <dl class="chat-growth__totals">
      <div><dt>Text of the chat, sent once</dt><dd>{{ formatCount(totals.once) }}<small>tokens</small></dd></div>
      <div><dt>Sent to the model in all</dt><dd class="chat-growth__sent">{{ formatCount(totals.sent) }}<small>tokens</small></dd></div>
      <div><dt>Each token was sent</dt><dd>{{ totals.times.toFixed(1) }}<small>times on average</small></dd></div>
    </dl>
    <!-- Two drawings, one shows: the server does not know the width. -->
    <GrowthChart class="chat-growth__wide" :calls="calls" :count="count" />
    <GrowthChart class="chat-growth__compact" :calls="calls" :count="count" is-compact />
    <div class="chat-growth__controls">
      <label :for="inputId">Customer’s questions: <b>{{ count }}</b></label>
      <input :id="inputId" v-model.number="count" type="range" min="1" :max="calls.length">
      <span><i class="chat-growth__new" />new in this call</span>
      <span><i class="chat-growth__old" />sent again</span>
    </div>
    <p class="chat-growth__note">A chat of 20 questions, gpt-4o-mini. Buggregator shows it as one conversation, each message once, with the real numbers on every call. If the provider charges less for a cached part, you see that part too.</p>
  </div>
</template>

<style scoped>
.chat-growth {
  --g-new: var(--link);
  --g-old: var(--blue-900);

  padding: 26px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.chat-growth__totals {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 56px;
  margin: 0 0 20px;
}

.chat-growth__totals dt {
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.chat-growth__totals dd {
  margin: 0;
  font-size: 32px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.25;
}

.chat-growth__totals small {
  margin-left: 7px;
  font-size: 15px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

.chat-growth__totals .chat-growth__sent {
  color: theme('colors.accent.hover');
}

.chat-growth__compact {
  display: none;
}

.chat-growth__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  align-items: center;
  margin-top: 14px;
  font-size: 14.5px;
  color: theme('colors.code.text');
}

.chat-growth__controls b {
  display: inline-block;
  min-width: 1.4em;
  color: var(--text);
}

.chat-growth__controls input {
  flex: 1 1 260px;
  min-width: 0;
  height: 44px;
  accent-color: var(--link);
  cursor: pointer;
}

.chat-growth__controls input:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.chat-growth__controls i {
  display: inline-block;
  width: 12px;
  height: 12px;
  margin-right: 7px;
  border-radius: 2px;
  vertical-align: -1px;
}

.chat-growth__new { background: var(--g-new); }
.chat-growth__old { background: var(--g-old); outline: 1px solid var(--blue-800); }

.chat-growth__note {
  max-width: 56em;
  margin-top: 14px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 599px) {
  .chat-growth {
    padding: 18px 14px;
  }

  .chat-growth__totals {
    gap: 12px 32px;
  }

  .chat-growth__totals dd {
    font-size: 26px;
  }

  .chat-growth__wide {
    display: none;
  }

  .chat-growth__compact {
    display: block;
  }

  .chat-growth__controls input {
    flex-basis: 100%;
  }
}
</style>
