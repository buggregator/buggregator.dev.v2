<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { SHOP } from '~/data/testing-demo'
import type { ShopStage } from '~/shared/lib/testing/run'

// What the browser of the test shows. The customer's world is light.
defineProps<{ stage: ShopStage }>()

const PATHS: Record<ShopStage, string> = { pay: 'checkout', code: 'confirm', typed: 'confirm', done: 'done' }
</script>

<template>
  <div class="shop">
    <div class="shop__bar"><i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" /><span>shop.northwind.example/{{ PATHS[stage] }}</span></div>
    <div class="shop__page">
      <template v-if="stage === 'pay'">
        <p>Order {{ SHOP.order }}</p>
        <span class="shop__pay">Pay {{ SHOP.total }}</span>
      </template>
      <template v-else-if="stage === 'done'">
        <span class="shop__tick"><FeatureIcon name="check" /></span>
        <b>Thank you for your order</b>
        <p>Your receipt is on its way to {{ SHOP.mail }}</p>
      </template>
      <template v-else>
        <p>We sent you a code by SMS</p>
        <span class="shop__code">
          <span class="sr-only">{{ stage === 'typed' ? SHOP.code : 'The field for the code is empty' }}</span>
          <i v-for="(digit, i) in SHOP.code" :key="i" aria-hidden="true">{{ stage === 'typed' ? digit : '' }}</i>
        </span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.shop {
  overflow: hidden;
  border-radius: 10px;
  background: #fff;
  color: #16181d;
}

.shop__bar {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 8px 12px;
  background: #e7eae7;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  line-height: 1.6;
  color: #4a4f57;
}

.shop__bar i {
  flex: none;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #b9beba;
}

.shop__bar span {
  margin-left: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shop__page {
  display: grid;
  gap: 10px;
  place-content: center;
  justify-items: center;
  height: 150px;
  padding: 12px;
  text-align: center;
}

.shop__page b {
  font-size: 21px;
  font-weight: 700;
  line-height: 1.25;
}

.shop__page p {
  font-size: 14.5px;
  line-height: 1.6;
  color: #4a4f57;
}

.shop__pay {
  padding: 9px 18px;
  border-radius: 9px;
  background: #17453b;
  font-size: 15px;
  font-weight: 600;
  color: #fff;
}

.shop__code {
  display: flex;
  gap: 6px;
}

.shop__code i {
  display: grid;
  place-items: center;
  width: 32px;
  height: 40px;
  border: 1px solid #9aa19c;
  border-radius: 7px;
  font-family: "JetBrains Mono", monospace;
  font-size: 19px;
  font-style: normal;
  font-weight: 500;
}

.shop__tick {
  --icon-size: 20px;

  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #17803d;
  color: #fff;
}
</style>
