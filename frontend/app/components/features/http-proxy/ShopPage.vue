<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { ORDER, OUTCOMES } from '~/data/proxy-demo'
import { clock, type Outcome } from '~/shared/lib/proxy/payment-run'

// The customer's page. It is light on purpose: the only thing on the stage a
// customer sees.
const props = defineProps<{
  // Whole seconds since «Pay».
  seconds: number
  // null: the payment still runs.
  outcome: Outcome | null
}>()
const emit = defineEmits<{ again: [] }>()

const pay = ref<HTMLElement | null>(null)
const again = ref<HTMLElement | null>(null)

async function payAgain() {
  emit('again')
  await nextTick()
  pay.value?.focus()
}

// The button turns into a result: whoever stood on it stands on «Pay again».
watch(() => props.outcome, async () => {
  const hadFocus = pay.value !== null && document.activeElement === pay.value
  await nextTick()
  if (hadFocus) again.value?.focus()
})
</script>

<template>
  <div class="shop">
    <div class="shop__address">northwind.example/checkout</div>
    <div class="shop__page">
      <dl class="shop__order">
        <div v-for="line in ORDER.lines" :key="line.name"><dt>{{ line.name }}</dt><dd>{{ line.price }}</dd></div>
        <div class="shop__total"><dt>Order {{ ORDER.number }}</dt><dd>{{ ORDER.total }}</dd></div>
      </dl>
      <div class="shop__result" aria-live="polite">
        <template v-if="outcome">
          <div class="shop__message" :class="`shop__message--${outcome}`">
            <FeatureIcon :name="OUTCOMES[outcome].icon" /><span>{{ OUTCOMES[outcome].text }}</span>
          </div>
          <button ref="again" type="button" class="shop__again" @click="payAgain">Pay again</button>
        </template>
        <button v-else ref="pay" type="button" class="shop__pay" aria-disabled="true">
          <i aria-hidden="true" /><span>Paying…<span v-if="seconds" aria-hidden="true">{{ ` ${clock(seconds * 1000)}` }}</span></span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shop {
  display: flex;
  flex-direction: column;
  height: 224px;
  overflow: hidden;
  border-radius: 12px;
  background: #fff;
  color: #0f172a;
}

.shop__address {
  padding: 7px 12px;
  background: #e2e8f0;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 1.6;
  color: #475569;
}

.shop__page {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 14px 16px 16px;
}

.shop__order {
  margin: 0;
  font-size: 14px;
  line-height: 1.75;
}

.shop__order div {
  display: flex;
  justify-content: space-between;
}

.shop__order dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
}

.shop__order .shop__total {
  margin-top: 5px;
  padding-top: 4px;
  border-top: 1px solid #cbd5e1;
  font-weight: 600;
}

.shop__result {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 64px;
  margin-top: auto;
}

.shop__pay {
  display: flex;
  gap: 9px;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 44px;
  border-radius: 9px;
  background: #475569;
  font-size: 15px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #fff;
  cursor: default;
}

.shop__pay i {
  width: 15px;
  height: 15px;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  border-radius: 50%;
  animation: shop-turn 1s linear infinite;
}

@keyframes shop-turn {
  to { transform: rotate(1turn); }
}

.shop__message {
  --icon-size: 19px;

  display: flex;
  gap: 9px;
  align-items: flex-start;
  min-height: 60px;
  padding: 10px 11px;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
}

.shop__message--paid { background: #dcfce7; color: #14532d; }
.shop__message--fail { background: #ffe4e6; color: #881337; }
.shop__message--saved { background: #fef3c7; color: #713f12; }

.shop__again {
  align-self: flex-start;
  min-height: 24px;
  margin-top: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #1d4ed8;
}

.shop__again:hover {
  text-decoration: underline;
}

.shop button:focus-visible {
  outline: 2px solid #1d4ed8;
  outline-offset: 2px;
}

/* The narrow column: «Your order is saved…» stays on two lines, so «Pay again»
   is inside the box. */
@media (min-width: 1024px) and (max-width: 1239px) {
  .shop__page {
    padding: 8px 12px 10px;
  }

  .shop__order {
    line-height: 1.6;
  }

  .shop__message {
    gap: 7px;
    padding: 8px 9px;
    font-size: 13px;
  }
}

@media (max-width: 767px) {
  .shop {
    height: auto;
    min-height: 224px;
  }

  .shop__result {
    min-height: 110px;
  }

  .shop__again {
    min-height: 44px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .shop__pay i {
    animation: none;
  }
}
</style>
