<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { SMS_SAMPLES } from '~/data/sms-demo'
import { smsFacts } from '~/shared/lib/sms/sms-facts'
import { plural, smsParts } from '~/shared/lib/sms/sms-words'

// The same text with a curly and with a plain quote: 3 paid parts or 1.
const CURLY = SMS_SAMPLES.find(s => s.id === 'quote')!.text
const quoteAt = CURLY.indexOf('’')

const isCurly = ref(true)
const OPTIONS = [{ value: true, label: 'Curly quote ’' }, { value: false, label: 'Plain quote \'' }]

const text = computed(() => (isCurly.value ? CURLY : CURLY.replace('’', '\'')))
const facts = computed(() => smsFacts(text.value))
const parts = computed(() => smsParts(text.value, facts.value, [quoteAt]))
</script>

<template>
  <div class="parts">
    <div class="parts__top">
      <p class="parts__total" aria-live="polite">
        {{ plural(parts.length, 'part') }}
        <small>{{ facts.count.characters }} characters, {{ facts.count.unicode ? 'Unicode' : 'GSM-7' }}, up to {{ facts.count.perPart }} in a part</small>
      </p>
      <SegmentedButtons v-model="isCurly" :options="OPTIONS" label="Quote in the text" />
    </div>
    <ol class="parts__list">
      <li v-for="(part, i) in parts" :key="i" class="parts__part">
        <b>Part {{ i + 1 }}</b>
        <p><template v-for="(piece, n) in part.pieces" :key="n"><mark v-if="piece.marked">{{ piece.text }}</mark><template v-else>{{ piece.text }}</template></template></p>
        <span>{{ part.units }} / {{ part.perPart }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.parts {
  padding: 26px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.parts__top {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 24px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 22px;
}

.parts__total {
  font-size: 30px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.parts__total small {
  margin-left: 10px;
  font-size: 15px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

/* The place of three parts is kept: a plain quote does not move the page. */
.parts__list {
  display: grid;
  align-content: start;
  gap: 12px;
  min-height: 180px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.parts__part {
  display: grid;
  grid-template-columns: 70px 1fr 74px;
  gap: 16px;
  align-items: center;
  padding: 14px 16px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.landing-base');
}

.parts__part b {
  font-size: 14px;
}

.parts__part p {
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-variant-ligatures: none;
  line-height: 1.6;
  color: theme('colors.code.text');
  overflow-wrap: anywhere;
}

.parts__part mark {
  padding: 0 3px;
  border-radius: 3px;
  background: theme('colors.warn.DEFAULT');
  font-weight: 600;
  color: #1a1300;
}

.parts__part span {
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  text-align: right;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 767px) {
  .parts {
    padding: 18px;
  }

  .parts__list {
    min-height: 330px;
  }

  .parts__part {
    grid-template-columns: 1fr auto;
    gap: 6px 12px;
  }

  .parts__part p {
    grid-row: 2;
    grid-column: 1 / -1;
  }
}
</style>
