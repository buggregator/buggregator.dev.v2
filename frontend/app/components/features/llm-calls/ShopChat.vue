<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import RichLine from '~/components/features/page/RichLine.vue'
import { EXPLANATIONS } from '~/data/llm-calls-demo'
import type { Turn } from '~/shared/lib/llm/chat'

// The chat as Anna saw it in the shop. Light on purpose: this is the
// customer's world. Every answer of the bot is a button.
const props = defineProps<{ turns: Turn[] }>()
const selected = defineModel<number>({ required: true })

type Bubble = { text: string, answer: number | null }
const bubbles = computed<Bubble[]>(() => {
  let answer = 0
  return props.turns.flatMap(turn => [
    ...turn.user.map(text => ({ text, answer: null })),
    ...turn.text.map(text => ({ text, answer: answer++ })),
  ])
})
</script>

<template>
  <div class="shop-chat">
    <div class="shop-chat__head">
      <span class="shop-chat__logo" aria-hidden="true">N</span>
      <span>Northwind<small>Assistant</small></span>
    </div>
    <div class="shop-chat__body">
      <template v-for="(bubble, i) in bubbles" :key="i">
        <p v-if="bubble.answer === null" class="shop-chat__customer">{{ bubble.text }}</p>
        <template v-else>
          <button
            type="button"
            class="shop-chat__answer"
            :data-answer="bubble.answer"
            :aria-pressed="selected === bubble.answer"
            @click="selected = bubble.answer"
          >
            {{ bubble.text }}
            <span class="shop-chat__why"><FeatureIcon name="search" />Why this answer?</span>
          </button>
          <!-- On a phone the explanation opens under the answer. -->
          <div v-if="selected === bubble.answer" class="shop-chat__explanation">
            <RichLine :text="EXPLANATIONS[bubble.answer]!.text" />
          </div>
        </template>
      </template>
    </div>
  </div>
</template>

<style scoped>
.shop-chat {
  overflow: hidden;
  border-radius: 18px;
  background: #fff;
  color: #16181d;
  box-shadow: var(--shadow-window);
}

.shop-chat__head {
  display: flex;
  gap: 11px;
  align-items: center;
  padding: 14px 16px;
  background: #17453b;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.25;
  color: #fff;
}

.shop-chat__logo {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #e8efe9;
  font-size: 16px;
  font-weight: 700;
  color: #17453b;
}

.shop-chat__head small {
  display: block;
  font-size: 13px;
  font-weight: 400;
  color: #d3e2dc;
}

.shop-chat__body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 420px;
  padding: 16px;
  background: #f6f7f5;
  font-size: 14.5px;
  line-height: 1.42;
}

.shop-chat__customer {
  align-self: flex-end;
  max-width: 84%;
  padding: 9px 13px;
  border-radius: 16px 16px 4px 16px;
  background: #17453b;
  color: #fff;
}

.shop-chat__answer {
  align-self: flex-start;
  max-width: 90%;
  padding: 9px 13px 8px;
  border: 1px solid #d4d9d5;
  border-radius: 16px 16px 16px 4px;
  background: #fff;
  text-align: left;
}

.shop-chat__answer:hover {
  border-color: var(--blue-700);
  background: #fbfcff;
}

.shop-chat__answer[aria-pressed="true"] {
  border-color: var(--blue-600);
  box-shadow: 0 0 0 2px var(--blue-600);
}

.shop-chat__answer:focus-visible {
  outline: 3px solid var(--blue-700);
  outline-offset: 4px;
}

.shop-chat__why {
  --icon-size: 15px;

  display: flex;
  gap: 5px;
  align-items: center;
  margin-top: 5px;
  font-size: 13px;
  font-weight: 600;
  color: var(--blue-700);
}

.shop-chat__explanation {
  display: none;
}

@media (max-width: 899px) {
  .shop-chat__body {
    min-height: 0;
  }

  .shop-chat__explanation {
    display: block;
    margin: -2px 0 4px;
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--a-note);
    line-height: 1.5;
    color: theme('colors.code.text');
  }
}

@media (max-width: 599px) {
  .shop-chat__body {
    padding: 12px;
  }
}
</style>
