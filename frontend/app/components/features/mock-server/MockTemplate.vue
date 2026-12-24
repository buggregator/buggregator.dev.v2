<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { ITEM_COUNTS, madeUpOrder, ORDER_TEMPLATE, type ItemCount, type Seed } from '~/data/mock-demo'
import { typedId } from '~/shared/lib/mock/answer'
import { orderPieces, templatePieces } from '~/shared/lib/mock/pieces'

// A template on the left, its answer on the right, in the same colours. The
// answers were recorded from 2.23.0; only the id follows the field.
const orderId = ref('NW-20418')
const itemCount = ref<ItemCount>(2)
const seed = ref<Seed>(0)
const turn = ref(0)

const TEMPLATE = templatePieces(ORDER_TEMPLATE)
// {id} is one segment of a path: without one the rule does not match.
const answer = computed(() => {
  const { id, fits } = typedId(orderId.value)
  if (fits) return orderPieces(id, madeUpOrder(seed.value, itemCount.value, turn.value))
  return [{ text: JSON.stringify({ error: `no mock rule matched GET /orders/${id}` }), kind: undefined }]
})

const LEGEND = [
  { kind: 'call', words: 'path, query, body, header', text: 'from the call' },
  { kind: 'fake', words: 'fake', text: 'made up' },
  { kind: 'loop', words: 'range, add, if', text: 'loops and logic' },
]
</script>

<template>
  <div class="template">
    <div class="template__box">
      <div class="template__head"><b>Rule GET /orders/{id}</b><span>template</span></div>
      <pre><span v-for="(piece, i) in TEMPLATE" :key="i" :class="piece.kind && `template__${piece.kind}`">{{ piece.text }}</span></pre>
    </div>
    <div class="template__box">
      <div class="template__head">
        <label>/orders/<input v-model="orderId" aria-label="Order id" maxlength="16" spellcheck="false" autocomplete="off"></label>
        <label>?items=<select v-model="itemCount" aria-label="Items"><option v-for="n in ITEM_COUNTS" :key="n" :value="n">{{ n }}</option></select></label>
      </div>
      <pre class="template__answer"><span v-for="(piece, i) in answer" :key="i" :class="piece.kind && `template__${piece.kind}`">{{ piece.text }}</span></pre>
      <div class="template__foot">
        <SegmentedButtons v-model="seed" class="template__seed" :options="[{ value: 0, label: 'No seed' }, { value: 42, label: 'Seed 42' }]" label="Seed" />
        <button type="button" class="template__again" @click="turn++"><FeatureIcon name="refresh" />Call again</button>
      </div>
    </div>
  </div>
  <ul class="template-legend">
    <li v-for="item in LEGEND" :key="item.kind"><b :class="`template__${item.kind}`">{{ item.words }}</b>{{ item.text }}</li>
  </ul>
  <p class="template-note" aria-live="polite">{{ seed ? 'The seed is 42: the same customer in every test run.' : 'No seed: a new customer on every call.' }}</p>
</template>

<style scoped>
.template {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 24px;
}

.template__box {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.code.bg');
}

.template__head {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  min-height: 62px;
  padding: 11px 16px;
  border-bottom: 1px solid theme('colors.code.border');
  font-size: 14px;
}

.template__head > span {
  color: theme('colors.on-dark.secondary');
}

.template__head label {
  display: flex;
  gap: 8px;
  align-items: center;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  color: theme('colors.code.text');
}

.template__head input,
.template__head select {
  height: 36px;
  padding: 0 9px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-deepest');
  font-weight: 500;
  color: var(--text);
}

.template__head input {
  width: 112px;
}

.template__head input:focus-visible,
.template__head select:focus-visible,
.template__again:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.template pre {
  flex: 1;
  margin: 0;
  padding: 18px;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-variant-ligatures: none;
  line-height: 1.75;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

/* Room for four items: the page below stays where it is. */
.template .template__answer {
  min-height: 306px;
}

.template__call { color: var(--link); }
.template__fake { color: var(--code-num); }
.template__loop { color: var(--ok); }

.template__foot {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  padding: 12px 16px;
  border-top: 1px solid theme('colors.code.border');
}

.template__again {
  --icon-size: 20px;

  display: inline-flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  min-height: 38px;
  padding: 0 20px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
}

.template__again:hover {
  background: theme('colors.landing-elevated');
}

.template-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 22px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
  font-size: 14.5px;
  color: theme('colors.on-dark.secondary');
}

.template-legend b {
  margin-right: 7px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-weight: 500;
}

.template-note {
  margin-top: 16px;
  font-size: 14.5px;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 899px) {
  .template {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .template__head input,
  .template__head select,
  .template__again {
    height: 44px;
    font-size: 16px;
  }

  .template pre {
    padding: 14px;
  }

  .template__seed {
    width: 100%;
  }

  .template__seed :deep(button) {
    flex: 1;
  }

  .template__again {
    flex: 1;
  }
}
</style>
