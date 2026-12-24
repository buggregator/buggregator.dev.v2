<script setup lang="ts">
import PhoneNote from '~/components/features/sms/PhoneNote.vue'
import SmsVerdict from '~/components/features/sms/SmsVerdict.vue'
import { CODE_FIRST, CODE_LAST } from '~/data/sms-demo'
import { PHONES, PHONE_SYSTEMS } from '~/shared/lib/sms/phone'
import { smsFacts } from '~/shared/lib/sms/sms-facts'

// The same SMS twice, the code at the end and at the start, as the short
// notification of both phones shows it. The clamp is the browser's own.
const CASES = [
  { title: 'The code at the end', tone: 'warn', verdict: 'Cut off on both', text: CODE_LAST, facts: smsFacts(CODE_LAST) },
  { title: 'The code first', tone: 'ok', verdict: 'Visible on both', text: CODE_FIRST, facts: smsFacts(CODE_FIRST) },
] as const
</script>

<template>
  <div class="compare">
    <article v-for="item in CASES" :key="item.title" class="compare__card">
      <header>
        <h3>{{ item.title }}</h3>
        <SmsVerdict :tone="item.tone">{{ item.verdict }}</SmsVerdict>
      </header>
      <div class="compare__wall">
        <template v-for="os in PHONE_SYSTEMS" :key="os">
          <small>{{ PHONES[os].name }}</small>
          <div class="ph-theme ph-theme--dark" :class="`ph-theme--${os}`" :style="{ width: '100%', maxWidth: `${PHONES[os].noteWidth}px` }">
            <PhoneNote :os="os" state="short" :text="item.text" :facts="item.facts" />
          </div>
        </template>
      </div>
    </article>
  </div>
</template>

<style scoped>
.compare {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.compare__card {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.compare__card header {
  --icon-size: 20px;

  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px;
  font-size: 15px;
}

.compare__card h3 {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.compare__wall {
  display: grid;
  gap: 14px;
  justify-items: center;
  padding: 22px;
  background: linear-gradient(168deg, #0b1526, #14304a 50%, #24505a);
}

.compare__wall small {
  justify-self: start;
  margin-bottom: -6px;
  font-size: 13px;
  color: #d5dbe5;
}

@media (max-width: 899px) {
  .compare {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .compare__wall {
    padding: 18px 12px;
  }
}
</style>
