<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { FactRow } from '~/shared/lib/sms/sms-words'

// What the text tells: length, encoding, code, link, sender.
defineProps<{ rows: FactRow[] }>()
</script>

<template>
  <dl class="facts">
    <div v-for="row in rows" :key="row.key" class="facts__item">
      <dt>{{ row.title }}</dt>
      <dd class="facts__value">
        <FeatureIcon v-if="row.tone" :name="row.tone === 'ok' ? 'check' : 'alert'" :class="`facts__icon--${row.tone}`" />
        {{ row.value }}
      </dd>
      <dd class="facts__text">
        <template v-for="(word, i) in row.text" :key="i"><template v-if="typeof word === 'string'">{{ word }}</template><b v-else>{{ word.code }}</b></template>
      </dd>
    </div>
  </dl>
</template>

<style scoped>
.facts {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  margin: 30px 0 0;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
}

.facts__item {
  min-width: 0;
  padding: 16px 18px;
}

.facts__item + .facts__item {
  border-left: 1px solid theme('colors.landing-border');
}

.facts dt {
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

.facts__value {
  --icon-size: 18px;

  display: flex;
  align-items: center;
  gap: 7px;
  margin: 2px 0 0;
  font-size: 17px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.facts__icon--ok { color: theme('colors.ok.DEFAULT'); }
.facts__icon--warn { color: theme('colors.warn.DEFAULT'); }

/* Two lines are kept, so another text does not move the page. */
.facts__text {
  min-height: 39px;
  margin: 4px 0 0;
  font-size: 13.5px;
  line-height: 1.45;
  color: theme('colors.on-dark.secondary');
}

.facts__text b {
  color: #fff;
}

@media (max-width: 899px) {
  .facts {
    grid-template-columns: 1fr 1fr;
  }

  .facts__item + .facts__item {
    border-left: 0;
  }

  .facts__item:nth-child(n + 3) {
    border-top: 1px solid theme('colors.landing-border');
  }

  .facts__item:nth-child(even) {
    border-left: 1px solid theme('colors.landing-border');
  }
}
</style>
