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
  <HomeWindow class="shop" :class="{ 'is-bad': state === 'failed' }" address="northwind.example/checkout">
    <template #name>{{ t('home.pay.app') }}</template>
    <div class="in">
      <h3>{{ t('home.pay.order') }}</h3>
      <dl>
        <div v-for="line in ORDER.lines" :key="line.id">
          <dt>{{ t(`home.pay.${line.id}`) }}</dt>
          <dd>{{ money(line.price) }}</dd>
        </div>
        <div class="sum">
          <dt>{{ t('home.pay.total') }}</dt>
          <dd>{{ money(ORDER.total) }} EUR</dd>
        </div>
      </dl>
      <button type="button" class="buy" :aria-disabled="state === 'waiting'" @click="$emit('pay')">{{ buttonText }}</button>
      <p class="say" aria-live="polite">{{ state === 'failed' ? t('home.pay.failed') : t('home.pay.idle') }}</p>
    </div>
  </HomeWindow>
</template>
