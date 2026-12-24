<script setup lang="ts">
import { CSP_ICONS } from '~/components/features/csp-reports/csp-icons'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import candle from '~/components/features/csp-reports/art/candle.svg'
import lamp from '~/components/features/csp-reports/art/lamp.svg'
import mark from '~/components/features/csp-reports/art/mark.svg'
import mug from '~/components/features/csp-reports/art/mug.svg'
import { blockedNote, checkoutLabel, paymentGone, type CheckoutPart, type CspVerdict } from '~/data/csp-demo'

// The checkout of Northwind as the verdict leaves it. A drawing: nothing in
// it is a real field or button.
const props = defineProps<{ verdict: CspVerdict }>()

const PICTURES = [mug, lamp, candle]
const isGone = (...parts: CheckoutPart[]) => props.verdict.mode === 'enforce' && parts.some(p => props.verdict.blocked.includes(p))
const headingNote = computed(() => (isGone('css') ? 'font blocked' : isGone('own') ? 'styles blocked' : ''))
</script>

<template>
  <div>
    <div class="csp-head">
      <h2>The browser shows</h2>
      <span class="csp-shop__note">{{ blockedNote(verdict) }}</span>
    </div>
    <div class="csp-shop" :class="{ 'csp-shop--plain': headingNote }" role="img" :aria-label="checkoutLabel(verdict)">
      <div class="csp-shop__address"><i /><i /><i />shop.northwind.example/checkout</div>
      <div class="csp-shop__page">
        <div class="csp-shop__brand">
          <img :src="mark" alt="" width="22" height="22">Northwind
          <span>Cart <em v-if="isGone('inline')" class="csp-shop__missing">no number</em><b v-else>4</b></span>
        </div>
        <div class="csp-shop__title">Checkout<em v-if="headingNote" class="csp-shop__missing">{{ headingNote }}</em></div>
        <div class="csp-shop__goods">
          <span v-for="(picture, i) in PICTURES" :key="i" :class="{ 'csp-shop__hole': isGone('img') }">
            <FeatureIcon v-if="isGone('img')" :svg="CSP_ICONS.blocked" />
            <img v-else :src="picture" alt="">
          </span>
        </div>
        <div class="csp-shop__total">
          <span>Total with delivery</span>
          <em v-if="isGone('api', 'ownjs')" class="csp-shop__missing">not loaded</em>
          <b v-else>€84.50</b>
        </div>
        <div v-if="paymentGone(verdict)" class="csp-shop__form csp-shop__form--gone csp-shop__hole">
          <FeatureIcon :svg="CSP_ICONS['credit-card']" />
          <b>The payment form was here</b>
          <code>{{ isGone('pay') ? 'script-src' : 'frame-src' }}</code>
        </div>
        <div v-else class="csp-shop__form">
          <span class="csp-shop__label">Card number</span>
          <div class="csp-shop__field">4242 4242 4242 4242</div>
          <div v-if="!isGone('spy')" class="csp-shop__spy"><FeatureIcon :svg="CSP_ICONS['eye-off']" />t.js copies it to stat-cnt.example</div>
          <div v-else class="csp-shop__row">
            <div class="csp-shop__field">12 / 29</div>
            <div class="csp-shop__field">•••</div>
          </div>
          <div class="csp-shop__pay">Pay €84.50</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.csp-shop__note {
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

.csp-shop {
  display: flex;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #cfc5b0;
  border-radius: 10px;
  background: #f5f0e6;
  font-family: Helvetica, Arial, sans-serif;
  font-size: 14px;
  line-height: 1.45;
  color: #22302b;
}

.csp-shop__address {
  display: flex;
  gap: 7px;
  align-items: center;
  padding: 8px 12px;
  background: #e6dfd0;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  color: #4d5a53;
}

.csp-shop__address i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #b9ae97;
}

.csp-shop__page {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  padding: 12px 16px 14px;
}

.csp-shop__brand {
  display: flex;
  gap: 8px;
  align-items: center;
  font-family: Georgia, serif;
  font-size: 16px;
  font-weight: 700;
  color: #1f3d36;
}

.csp-shop__brand span {
  display: flex;
  gap: 6px;
  align-items: center;
  margin-left: auto;
  font-family: Helvetica, Arial, sans-serif;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0;
}

.csp-shop__brand b {
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 10px;
  background: #b84a2e;
  font-size: 12px;
  line-height: 20px;
  text-align: center;
  color: #fff;
}

.csp-shop__title {
  display: flex;
  gap: 10px;
  align-items: center;
  font-family: Georgia, serif;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.15;
  color: #1f3d36;
}

.csp-shop--plain .csp-shop__title,
.csp-shop--plain .csp-shop__brand {
  font-family: "Courier New", monospace;
  letter-spacing: -0.04em;
}

.csp-shop__goods {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.csp-shop__goods > span {
  --icon-size: 20px;

  display: grid;
  place-items: center;
  height: 62px;
  overflow: hidden;
  border-radius: 6px;
}

.csp-shop__goods img {
  width: 100%;
  height: 62px;
  object-fit: cover;
}

.csp-shop__total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 42px;
  padding: 8px 0;
  border-top: 1px solid #dcd2bd;
  border-bottom: 1px solid #dcd2bd;
}

.csp-shop__total b {
  font-size: 17px;
  line-height: 1.45;
}

.csp-shop__form {
  display: grid;
  flex: 1;
  gap: 8px;
  align-content: start;
  padding: 12px 14px;
  border-radius: 8px;
  background: #fff;
}

.csp-shop__label {
  font-size: 12.5px;
  color: #4d5a53;
}

.csp-shop__field {
  display: flex;
  align-items: center;
  height: 34px;
  padding: 0 10px;
  border: 1px solid #c5bba6;
  border-radius: 5px;
  font-family: "JetBrains Mono", monospace;
  font-weight: 500;
}

.csp-shop__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.csp-shop__pay {
  display: grid;
  place-items: center;
  height: 38px;
  border-radius: 6px;
  background: #1f3d36;
  font-weight: 700;
  color: #fff;
}

.csp-shop__spy {
  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 34px;
  padding: 6px 10px;
  border-radius: 5px;
  background: #fde4e4;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  color: #9f1239;
}

.csp-shop__missing {
  padding: 0 6px;
  border: 1px dashed #be123c;
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-style: normal;
  font-weight: 500;
  line-height: 18px;
  letter-spacing: 0;
  color: #9f1239;
}

.csp-shop__hole {
  border: 2px dashed #be123c;
  background: repeating-linear-gradient(135deg, rgba(190, 18, 60, 0.07) 0 8px, transparent 8px 16px);
  color: #9f1239;
}

.csp-shop__form--gone {
  --icon-size: 28px;

  gap: 6px;
  place-content: center;
  justify-items: center;
  text-align: center;
}

.csp-shop__form--gone b {
  font-size: 16px;
}

.csp-shop__form--gone code {
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
}

@media (max-width: 767px) {
  .csp-shop {
    min-height: 430px;
  }

  .csp-shop__form {
    min-height: 206px;
  }
}
</style>
