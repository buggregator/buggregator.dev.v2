<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { NEWSLETTER_PRODUCTS, PRODUCTS } from '~/data/email-demo'
import { clipNewsletter, GMAIL_LIMIT_KB, MAIL_ART, type NewsletterParts } from '~/shared/lib/email/mail-html'

// The newsletter grows with a slider; Gmail hides what is behind 102 KB.
const props = defineProps<{ newsletter: NewsletterParts }>()

const METER_KB = 162
const limitAt = `${GMAIL_LIMIT_KB / METER_KB * 100}%`

const count = ref(NEWSLETTER_PRODUCTS)
const clip = computed(() => clipNewsletter(props.newsletter, PRODUCTS, count.value))
const kb = computed(() => clip.value.kb.toFixed(0))
const inputId = useId()
</script>

<template>
  <div class="clip" :style="{ '--limit-at': limitAt }">
    <div>
      <p class="clip__kb">{{ kb }}<small>KB of HTML</small></p>
      <div class="clip__meter" :class="{ 'clip__meter--over': clip.isCut }" aria-hidden="true">
        <i :style="{ width: `${clip.kb / METER_KB * 100}%` }" /><em>{{ GMAIL_LIMIT_KB }} KB</em>
      </div>
      <label class="clip__label" :for="inputId">Products in the mail <output :for="inputId">{{ count }}</output></label>
      <input
        :id="inputId"
        v-model.number="count"
        type="range"
        min="6"
        max="60"
        step="3"
        :aria-valuetext="`${count} products, ${kb} KB`"
      >
      <p class="clip__verdict" :class="{ 'clip__verdict--over': clip.isCut }" aria-live="polite">
        <template v-if="clip.isCut">
          <b><FeatureIcon name="alert" />Email exceeds 102 KB</b>
          Buggregator says so on the page of the mail. {{ count - clip.shown }} of {{ count }} products and the unsubscribe link are hidden.
        </template>
        <template v-else>
          <b><FeatureIcon name="check" />The whole mail is shown</b>
          {{ clip.room ? `Room for ${clip.room} more products of 2.5 KB each.` : 'Not one more product fits.' }}
        </template>
      </p>
    </div>
    <div class="clip__mail">
      <p class="clip__head"><img :src="`${MAIL_ART}/mark.svg`" alt="" width="24" height="24">Northwind<span>Things for slow evenings</span></p>
      <div class="clip__products">
        <template v-for="n in count" :key="n">
          <p v-if="clip.isCut && n === clip.shown + 1" class="clip__cut">
            [Message clipped] <b>View entire message</b><span>102 KB: Gmail stops here</span>
          </p>
          <div :class="{ 'clip__product--hidden': n > clip.shown }">
            <img :src="`${MAIL_ART}/${PRODUCTS[(n - 1) % PRODUCTS.length]!.key}.svg`" alt="" width="60" height="60"><i /><i />
          </div>
        </template>
      </div>
      <p class="clip__foot" :class="{ 'clip__foot--hidden': clip.isCut }">
        <span>You get this because you bought something from us. <u>Unsubscribe</u></span>
        <b><FeatureIcon :name="clip.isCut ? 'eye-off' : 'check'" />{{ clip.isCut ? 'Nobody sees this link' : 'Visible' }}</b>
      </p>
    </div>
  </div>
</template>

<style scoped>
.clip {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 48px;
  align-items: start;
}

.clip__kb {
  font-size: 58px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  letter-spacing: -0.02em;
}

.clip__kb small {
  margin-left: 8px;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 0;
  color: theme('colors.on-dark.secondary');
}

.clip__meter {
  position: relative;
  height: 12px;
  margin: 22px 0 34px;
  border-radius: 6px;
  background: theme('colors.landing-elevated');
}

.clip__meter i {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 6px;
  background: #338ced;
}

.clip__meter--over i {
  background: #eb6263;
}

.clip__meter::after {
  position: absolute;
  top: -6px;
  bottom: -6px;
  left: var(--limit-at);
  width: 2px;
  background: #fff;
  content: "";
}

.clip__meter em {
  position: absolute;
  top: 20px;
  left: var(--limit-at);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-style: normal;
  font-weight: 500;
  line-height: 1.6;
  white-space: nowrap;
  color: theme('colors.code.text');
  transform: translateX(-50%);
}

.clip__label {
  display: flex;
  justify-content: space-between;
  font-size: 15px;
  font-weight: 600;
}

.clip__label output {
  font-variant-numeric: tabular-nums;
}

.clip input {
  width: 100%;
  height: 44px;
  margin: 0;
  background: none;
  cursor: pointer;
  appearance: none;
}

.clip input:focus-visible {
  border-radius: 8px;
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.clip input::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 3px;
  background: theme('colors.landing-border-hover');
}

.clip input::-moz-range-track {
  height: 6px;
  border-radius: 3px;
  background: theme('colors.landing-border-hover');
}

.clip input::-webkit-slider-thumb {
  width: 24px;
  height: 24px;
  margin-top: -9px;
  border: 3px solid var(--section-ground);
  border-radius: 50%;
  background: theme('colors.accent.DEFAULT');
  appearance: none;
}

.clip input::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border: 3px solid var(--section-ground);
  border-radius: 50%;
  background: theme('colors.accent.DEFAULT');
}

.clip input:hover::-webkit-slider-thumb {
  background: theme('colors.accent.hover');
}

.clip__verdict {
  min-height: 112px;
  margin-top: 14px;
  padding-top: 18px;
  border-top: 1px solid theme('colors.landing-border');
  font-size: 15px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.clip__verdict b {
  --icon-size: 20px;

  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 4px;
  font-weight: 600;
  color: theme('colors.ok.DEFAULT');
}

.clip__verdict--over b {
  color: theme('colors.warn.DEFAULT');
}

.clip__mail {
  min-width: 0;
  padding: 18px 22px 20px;
  border-radius: 14px;
  background: #f5f0e6;
  color: #22302b;
}

.clip__head {
  display: flex;
  gap: 10px;
  align-items: center;
  margin-bottom: 14px;
  font-family: Georgia, serif;
  font-size: 16px;
  font-weight: 700;
  color: #1f3d36;
}

.clip__head span {
  margin-left: auto;
  font-size: 22px;
}

.clip__products {
  display: grid;
  grid-template-columns: repeat(15, minmax(0, 1fr));
  gap: 8px;
}

.clip__products img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 5px;
}

.clip__products i {
  display: block;
  height: 4px;
  margin-top: 4px;
  border-radius: 2px;
  background: #c9c2b2;
}

.clip__products i + i {
  width: 50%;
  background: #dcd5c4;
}

.clip__product--hidden {
  opacity: 0.26;
  filter: grayscale(1);
}

.clip__cut {
  display: flex;
  flex-wrap: wrap;
  grid-column: 1 / -1;
  gap: 4px 14px;
  align-items: center;
  margin: 4px 0;
  padding: 10px 0;
  border-top: 2px solid #be123c;
  font-size: 14px;
}

.clip__cut b {
  font-weight: 500;
  color: #1155cc;
  text-decoration: underline;
}

.clip__cut span {
  margin-left: auto;
  font-weight: 600;
  color: #be123c;
}

.clip__foot {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #dcd2bd;
  font-size: 13.5px;
  color: #4d5a53;
}

.clip__foot u {
  color: #a03d24;
}

.clip__foot b {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  font-weight: 600;
  color: #166534;
}

.clip__foot--hidden > span,
.clip__foot--hidden u {
  color: #676d66;
  text-decoration: line-through;
}

.clip__foot--hidden b {
  color: #be123c;
}

@media (max-width: 1279px) {
  .clip {
    grid-template-columns: 260px minmax(0, 1fr);
    gap: 32px;
  }

  .clip__products {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }
}

@media (max-width: 899px) {
  .clip {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .clip__mail {
    padding: 16px;
  }

  .clip__head span {
    display: none;
  }

  .clip__products {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  .clip__cut span {
    width: 100%;
    margin-left: 0;
  }
}
</style>
