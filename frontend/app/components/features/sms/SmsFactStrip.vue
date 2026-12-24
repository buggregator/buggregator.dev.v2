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
  margin: 40px 0 0;
  border-radius: 14px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
}

.facts__item {
  min-width: 0;
  padding: 18px 20px 20px;
}

.facts__item + .facts__item {
  border-left: 1px solid var(--line);
}

.facts dt {
  font-size: 14.5px;
  color: var(--text-3);
}

.facts__value {
  --icon-size: 20px;

  display: flex;
  align-items: center;
  gap: 8px;
  margin: 3px 0 0;
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.facts__icon--ok { color: var(--ok); }
.facts__icon--warn { color: var(--warn); }

/* Two lines are kept, so another text does not move the page. */
.facts__text {
  min-height: 42px;
  margin: 3px 0 0;
  font-size: 15px;
  line-height: 1.4;
  color: var(--text-2);
}

.facts__text b {
  color: var(--text);
}

@media (max-width: 1239px) {
  .facts {
    grid-template-columns: repeat(3, 1fr);
  }

  .facts__item + .facts__item {
    border-left: 0;
  }
}

@media (max-width: 767px) {
  .facts {
    grid-template-columns: minmax(0, 1fr);
  }

  .facts__item {
    padding: 14px 18px;
  }

  .facts__item + .facts__item {
    border-top: 1px solid var(--line);
  }

  .facts__text {
    min-height: 0;
  }
}
</style>
