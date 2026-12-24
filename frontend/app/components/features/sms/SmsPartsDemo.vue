<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { SMS_SAMPLES } from '~/data/sms-demo'
import { smsFacts } from '~/shared/lib/sms/sms-facts'
import { smsParts } from '~/shared/lib/sms/sms-words'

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
        <b>{{ parts.length }}</b> {{ parts.length === 1 ? 'part' : 'parts' }}
        <small>{{ facts.count.characters }} characters, {{ facts.count.unicode ? 'Unicode' : 'GSM-7' }}, up to {{ facts.count.perPart }} in a part</small>
      </p>
      <SegmentedButtons v-model="isCurly" :options="OPTIONS" label="Quote in the text" />
    </div>
    <ol class="parts__list">
      <li v-for="(part, i) in parts" :key="i" class="parts__part" :style="{ '--full': `${part.units / part.perPart * 100}%` }">
        <b>Part {{ i + 1 }}</b>
        <p><template v-for="(piece, n) in part.pieces" :key="n"><mark v-if="piece.marked">{{ piece.text }}</mark><template v-else>{{ piece.text }}</template></template></p>
        <span>{{ part.units }} / {{ part.perPart }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.parts {
  padding: 30px 32px 32px;
  border-radius: 14px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
}

.parts__top {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 24px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}

.parts__total {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  align-items: baseline;
  font-size: 34px;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.parts__total b {
  font-size: 92px;
  line-height: 0.9;
  letter-spacing: -0.06em;
}

.parts__total small {
  margin-left: 8px;
  font-size: 16px;
  font-weight: 400;
  letter-spacing: 0;
  color: var(--text-2);
}

/* The place of three parts is kept: a plain quote does not move the page. */
.parts__list {
  display: grid;
  align-content: start;
  gap: 10px;
  min-height: 200px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.parts__part {
  position: relative;
  display: grid;
  grid-template-columns: 74px 1fr auto;
  gap: 14px;
  align-items: center;
  overflow: hidden;
  padding: 16px 20px 20px;
  border-radius: 8px 8px 20px 20px;
  background: var(--bg);
  box-shadow: inset 0 0 0 1px var(--line);
}

/* How full the part is. */
.parts__part::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: var(--full);
  height: 4px;
  background: var(--action);
}

.parts__part p {
  font-family: var(--font-mono);
  font-size: 15.5px;
  font-variant-ligatures: none;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.parts__part mark {
  padding: 2px 5px;
  border-radius: 4px;
  font-weight: 500;
  color: var(--on-accent);
  background: var(--accent);
}

.parts__part span {
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--text-3);
}

@media (max-width: 767px) {
  .parts {
    padding: 20px 16px 16px;
  }

  .parts__total small {
    flex-basis: 100%;
    margin: 0;
  }

  .parts__list {
    min-height: 372px;
  }

  .parts__part {
    grid-template-columns: 1fr auto;
    gap: 8px;
    padding: 14px 16px 18px;
  }

  .parts__part p {
    grid-row: 2;
    grid-column: 1 / -1;
    font-size: 14.5px;
  }
}
</style>
