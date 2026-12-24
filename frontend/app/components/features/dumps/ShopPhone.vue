<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { ORDER } from '~/data/dumps-demo'
import recorded from '~/data/mocks/dumps-feature.json'
import type { PhoneScreen } from '~/shared/lib/dumps/hero'

// The shop's app on a phone, and the answer it got. The broken screen shows
// the real start of the answer, as text.
const props = defineProps<{ screen: PhoneScreen }>()

const { dumped, clean } = recorded.answers
const answer = computed(() => ({
  broken: { size: `${dumped.bytes.toLocaleString('en-US')} bytes`, type: dumped.type, tone: 'bad' },
  order: { size: `${clean.bytes} bytes`, type: clean.type, tone: 'good' },
  loading: { size: 'none yet', type: '–', tone: undefined },
  stopped: { size: 'no JSON', type: '–', tone: undefined },
}[props.screen]))
</script>

<template>
  <div class="shop-phone">
    <div class="shop-phone__body">
      <div class="shop-phone__notch" />
      <div v-if="screen === 'order'" class="shop-phone__app">
        <p class="shop-phone__title">Order {{ ORDER.number }}</p>
        <p class="shop-phone__total">{{ ORDER.total }} <small>{{ ORDER.currency }}</small></p>
        <p class="shop-phone__failed"><FeatureIcon name="alert" />Payment failed</p>
        <i /><i /><i />
      </div>
      <div v-else-if="screen === 'loading'" class="shop-phone__app shop-phone__app--loading">
        <span class="shop-phone__ring" />
        <p>Loading order <span class="shop-phone__number">{{ ORDER.number }}…</span></p>
      </div>
      <div v-else class="shop-phone__app">
        <p class="shop-phone__title">Something went wrong</p>
        <p v-if="screen === 'stopped'">The script was stopped. There is no order in the answer.</p>
        <template v-else>
          <p>We cannot show your order.</p>
          <div class="shop-phone__raw" aria-hidden="true">{{ dumped.start }}</div>
        </template>
      </div>
    </div>
    <dl class="shop-phone__answer">
      <div><dt>Answer</dt><dd :class="answer.tone && `shop-phone__size--${answer.tone}`">{{ answer.size }}</dd></div>
      <div><dt>Type</dt><dd>{{ answer.type }}</dd></div>
    </dl>
  </div>
</template>

<style scoped>
.shop-phone {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  padding: 18px 20px 14px;
  background: #111827;
}

.shop-phone__body {
  position: relative;
  flex: none;
  width: 206px;
  height: 344px;
  overflow: hidden;
  border: 6px solid #05070b;
  border-radius: 32px;
  outline: 1.5px solid #4b5563;
  background: #f4f5f7;
  color: #1f2430;
}

.shop-phone__notch {
  position: absolute;
  top: 7px;
  left: 50%;
  width: 62px;
  height: 17px;
  margin-left: -31px;
  border-radius: 99px;
  background: #05070b;
}

.shop-phone__app {
  height: 100%;
  padding: 50px 16px 0;
  font-size: 13.5px;
  line-height: 1.45;
}

.shop-phone__title {
  margin-bottom: 4px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
}

.shop-phone__number {
  white-space: nowrap;
}

.shop-phone__total {
  margin: 12px 0 4px;
  font-size: 32px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.shop-phone__total small {
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0;
}

.shop-phone__failed {
  --icon-size: 17px;

  display: flex;
  gap: 6px;
  align-items: center;
  margin-bottom: 22px;
  font-weight: 600;
  color: #b4123a;
}

.shop-phone__app i {
  display: block;
  height: 11px;
  margin-top: 11px;
  border-radius: 4px;
  background: #dfe3e9;
}

.shop-phone__app i:last-child {
  width: 60%;
}

.shop-phone__raw {
  height: 215px;
  margin: 14px -16px 0;
  padding: 10px 12px;
  overflow: hidden;
  background: #1f2430;
  font-family: "JetBrains Mono", monospace;
  font-size: 9.5px;
  line-height: 1.5;
  overflow-wrap: anywhere;
  color: #fda4af;
}

.shop-phone__app--loading {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 14px;
  padding-top: 0;
  text-align: center;
}

.shop-phone__ring {
  width: 30px;
  height: 30px;
  border: 3px solid #cbd2dc;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: shop-phone-ring 1s linear infinite;
}

@keyframes shop-phone-ring {
  to { transform: rotate(1turn); }
}

.shop-phone__answer {
  width: 100%;
  font-size: 13.5px;
}

.shop-phone__answer div {
  display: flex;
  gap: 10px;
  justify-content: space-between;
  line-height: 1.75;
}

.shop-phone__answer dt {
  color: #aab2bf;
}

.shop-phone__size--bad { font-weight: 700; color: theme('colors.err.DEFAULT'); }
.shop-phone__size--good { font-weight: 700; color: theme('colors.ok.DEFAULT'); }

@media (max-width: 767px) {
  .shop-phone {
    flex-direction: row;
    padding: 14px;
  }

  .shop-phone__body {
    width: 172px;
    height: 236px;
    border-radius: 26px;
  }

  .shop-phone__app {
    padding: 36px 12px 0;
    font-size: 12.5px;
  }

  .shop-phone__app--loading {
    padding-top: 0;
  }

  .shop-phone__total {
    margin: 6px 0 2px;
    font-size: 26px;
  }

  .shop-phone__failed {
    margin-bottom: 8px;
  }

  .shop-phone__raw {
    height: 120px;
    margin: 8px -12px 0;
  }

  .shop-phone__answer div {
    display: block;
    margin-bottom: 10px;
    line-height: 1.5;
  }
}

@media (prefers-reduced-motion: reduce) {
  .shop-phone__ring {
    animation: none;
  }
}
</style>
