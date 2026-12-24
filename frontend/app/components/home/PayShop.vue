<script setup lang="ts">
import HomeWindow from '~/components/home/HomeWindow.vue'
import type { PayState } from '~/composables/usePayRun'
import { ORDER } from '~/data/home-story'

// The shop of the visitor: the order, «Pay» and what the customer is told.
defineProps<{ state: PayState, buttonText: string }>()
defineEmits<{ pay: [] }>()

const { t, locale } = useI18n()
const money = (value: number) => new Intl.NumberFormat(locale.value, { minimumFractionDigits: 2 }).format(value)
</script>

<template>
  <HomeWindow class="pay-shop" address="northwind.example/checkout">
    <template #name>{{ t('home.pay.app') }}</template>
    <div class="pay-shop__body">
      <p class="pay-shop__order">{{ t('home.pay.order') }}</p>
      <dl>
        <div v-for="line in ORDER.lines" :key="line.id">
          <dt>{{ t(`home.pay.${line.id}`) }}</dt>
          <dd>{{ money(line.price) }}</dd>
        </div>
        <div class="pay-shop__total">
          <dt>{{ t('home.pay.total') }}</dt>
          <dd>{{ money(ORDER.total) }} EUR</dd>
        </div>
      </dl>
      <button type="button" class="pay-shop__pay" :aria-disabled="state === 'waiting'" @click="$emit('pay')">{{ buttonText }}</button>
      <p class="pay-shop__message" :class="{ 'is-bad': state === 'failed' }" aria-live="polite">
        {{ state === 'failed' ? t('home.pay.failed') : t('home.pay.idle') }}
      </p>
    </div>
  </HomeWindow>
</template>

<style scoped>
.pay-shop {
  display: flex;
  flex-direction: column;
  color: #1c1917;
  background: #fafaf9;
}

.pay-shop__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 20px;
}

.pay-shop__order {
  font-size: 18px;
  font-weight: 700;
}

.pay-shop dl {
  margin: 12px 0 20px;
}

.pay-shop dl div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 0;
  border-bottom: 1px solid #e7e5e4;
  font-size: 15px;
}

.pay-shop dd {
  margin: 0;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.pay-shop dl .pay-shop__total {
  border: 0;
  font-weight: 700;
}

.pay-shop__pay {
  min-height: 48px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  background: #1c1917;
}

.pay-shop__pay:hover {
  background: #44403c;
}

.pay-shop__pay[aria-disabled="true"] {
  cursor: progress;
  background: #57534e;
}

.pay-shop__message {
  min-height: 63px;
  margin-top: 14px;
  font-size: 14px;
  line-height: 1.5;
  color: #57534e;
}

.pay-shop__message.is-bad {
  font-weight: 600;
  color: #b91c1c;
}

@media (max-width: 767px) {
  .pay-shop__body {
    padding: 14px 16px;
  }

  .pay-shop dl {
    margin: 6px 0 12px;
  }

  .pay-shop dl div {
    padding: 6px 0;
  }

  .pay-shop__message {
    min-height: 42px;
    margin-top: 10px;
  }
}
</style>
