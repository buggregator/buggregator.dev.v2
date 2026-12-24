<script setup lang="ts">
import { FEEDBACK_LIMIT, MAX_MUGS, money, MUG_PRICE, OTHER_ITEMS } from './checkout-story'

// The checkout of the demo shop. Light on purpose: it is not Buggregator, but
// the page of the app that sends to it. What is typed here goes nowhere.
const props = defineProps<{ mugs: number, total: number, isPaying: boolean, isSent: boolean }>()
const emit = defineEmits<{ mugs: [count: number], pay: [], send: [] }>()
const draft = defineModel<string>({ required: true })

const fieldId = useId()
const field = ref<HTMLTextAreaElement | null>(null)
const thanks = ref<HTMLElement | null>(null)

async function send() {
  if (!draft.value.trim()) return field.value?.focus()
  emit('send')
  // The form is gone: the focus goes on to what took its place.
  await nextTick()
  thanks.value?.focus()
}

const isFixed = (mugs: number) => props.isPaying || mugs < 1 || mugs > MAX_MUGS
</script>

<template>
  <div class="shop" role="group" aria-label="Demo shop">
    <div class="shop__bar" aria-hidden="true"><i /><i /><i /><span>northwind.example/checkout</span></div>
    <div class="shop__body">
      <h2>Checkout</h2>
      <div class="shop__item">
        <svg viewBox="0 0 52 52" aria-hidden="true">
          <path d="M14 16h20v18a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5z" fill="#6b7f94" />
          <path d="M34 21h3a5 5 0 0 1 0 11h-3" fill="none" stroke="#6b7f94" stroke-width="3.5" />
          <path d="M14 16h20v5H14z" fill="#94a7ba" />
        </svg>
        <span>Stoneware mug<small>{{ money(MUG_PRICE) }} each</small></span>
        <span class="shop__count">
          <button type="button" aria-label="One less" :aria-disabled="isFixed(mugs - 1)" @click="emit('mugs', mugs - 1)">−</button>
          <output aria-label="Quantity">{{ mugs }}</output>
          <button type="button" aria-label="One more" :aria-disabled="isFixed(mugs + 1)" @click="emit('mugs', mugs + 1)">+</button>
        </span>
      </div>
      <dl class="shop__others">
        <div v-for="item in OTHER_ITEMS" :key="item.name"><dt>{{ item.name }}</dt><dd>{{ item.price.toFixed(2) }}</dd></div>
      </dl>
      <p class="shop__total"><span>Total</span><span>{{ money(total) }}</span></p>
      <button type="button" class="shop__pay" :aria-disabled="isPaying" @click="emit('pay')">{{ isPaying ? 'Paying…' : `Pay ${money(total)}` }}</button>

      <p v-if="isPaying" class="shop__result shop__result--wait"><b>Please wait</b>We are talking to your bank.</p>
      <p v-else class="shop__result"><b>Payment failed</b>You have not been charged. Try again.</p>

      <p v-if="isSent" ref="thanks" class="shop__thanks" tabindex="-1">Thank you. Your message is on its way.</p>
      <!-- Keeps its place while the shop waits: nothing under it moves. -->
      <div v-else class="shop__feedback" :class="{ 'shop__feedback--away': isPaying }">
        <label :for="fieldId">Tell us what happened</label>
        <textarea :id="fieldId" ref="field" v-model="draft" :maxlength="FEEDBACK_LIMIT" />
        <button type="button" @click="send">Send</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shop {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 14px;
  background: #f8fafc;
  color: #111827;
}

.shop__bar {
  display: flex;
  gap: 7px;
  align-items: center;
  padding: 10px 14px;
  background: #e2e8f0;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  line-height: 1.32;
  color: #475569;
}

.shop__bar i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #94a3b8;
}

.shop__bar span {
  margin-left: 6px;
}

.shop__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 11px;
  padding: 16px 20px 18px;
}

.shop h2 {
  font-size: 19px;
  font-weight: 700;
  line-height: 1.2;
}

.shop__item {
  display: grid;
  grid-template-columns: 52px 1fr auto;
  gap: 12px;
  align-items: center;
  font-size: 15px;
  line-height: 1.35;
}

.shop__item svg {
  width: 52px;
  height: 52px;
  border-radius: 10px;
  background: #e0e7ff;
}

.shop__item small {
  display: block;
  font-size: 13.5px;
  color: #475569;
}

.shop__count {
  display: flex;
  align-items: center;
  border: 1px solid #94a3b8;
  border-radius: 9px;
}

.shop__count button {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  font-size: 18px;
}

.shop__count button[aria-disabled="true"] {
  color: #64748b;
  cursor: default;
}

.shop__count button:not([aria-disabled="true"]):hover {
  background: #e2e8f0;
}

.shop__count output {
  min-width: 20px;
  font-weight: 600;
  text-align: center;
}

.shop__others {
  margin: 0;
  font-size: 14.5px;
  font-variant-numeric: tabular-nums;
  line-height: 1.75;
  color: #334155;
}

.shop__others div,
.shop__total {
  display: flex;
  justify-content: space-between;
}

.shop__others dd {
  margin: 0;
}

.shop__total {
  padding-top: 12px;
  border-top: 1px solid #cbd5e1;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  line-height: 1.6;
}

.shop__pay {
  min-height: 48px;
  border-radius: 10px;
  background: #111827;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.shop__pay:hover { background: #1f2937; }
.shop__pay:active { background: #000; }

.shop__pay[aria-disabled="true"] {
  background: #475569;
  cursor: progress;
}

.shop__result {
  min-height: 68px;
  padding: 12px 14px;
  border-radius: 10px;
  background: #fee2e2;
  font-size: 14.5px;
  line-height: 1.45;
  color: #7f1d1d;
}

.shop__result--wait {
  background: #e2e8f0;
  color: #334155;
}

.shop__result b {
  display: block;
  font-size: 16px;
}

.shop__feedback--away {
  visibility: hidden;
}

.shop__feedback label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.6;
}

.shop__feedback textarea {
  display: block;
  width: 100%;
  height: 62px;
  padding: 9px 11px;
  resize: none;
  border: 1px solid #94a3b8;
  border-radius: 9px;
  background: #fff;
  font-size: 14.5px;
  line-height: 1.4;
}

.shop__feedback button {
  min-height: 38px;
  margin-top: 8px;
  padding: 0 14px;
  border: 1px solid #64748b;
  border-radius: 9px;
  background: #fff;
  font-size: 14px;
  font-weight: 600;
}

.shop__feedback button:hover {
  background: #e2e8f0;
}

.shop__thanks {
  padding: 8px 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.6;
  color: #14532d;
}

.shop :focus-visible {
  outline: 2px solid #1d4ed8;
  outline-offset: 3px;
}

@media (max-width: 639px) {
  .shop__count button {
    width: 44px;
    height: 44px;
  }

  .shop__feedback button {
    min-height: 44px;
  }

  /* 16 px keeps iOS from zooming into the field. */
  .shop__feedback textarea {
    height: 66px;
    font-size: 16px;
  }
}
</style>
