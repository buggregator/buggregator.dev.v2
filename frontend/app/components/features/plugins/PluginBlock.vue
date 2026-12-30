<script setup lang="ts">
import type { CardBlock } from '~/data/plugins-demo'

// One block of a plugin's card, as plugin-block.vue of the app draws it. All of
// it is text. A wide table scrolls by itself, with the keyboard too.
defineProps<{ block: CardBlock }>()
</script>

<template>
  <section class="plugin-block">
    <h4 v-if="block.title" class="plugin-block__title">{{ block.title }}<span v-if="block.type === 'table'">{{ block.rows.length }}</span></h4>
    <dl v-if="block.type === 'keyvalue'" class="plugin-block__values">
      <div v-for="item in block.items" :key="item.key"><dt>{{ item.key }}</dt><dd>{{ item.value }}</dd></div>
    </dl>
    <!-- eslint-disable-next-line vuejs-accessibility/no-noninteractive-tabindex -->
    <div v-else-if="block.type === 'table'" class="plugin-block__scroll" role="region" :aria-label="block.title || 'Table'" tabindex="0">
      <table>
        <thead><tr><th v-for="column in block.columns" :key="column" scope="col">{{ column }}</th></tr></thead>
        <tbody>
          <tr v-for="(row, i) in block.rows" :key="i"><td v-for="(cell, j) in row" :key="j">{{ cell }}</td></tr>
        </tbody>
      </table>
    </div>
    <pre v-else class="plugin-block__code">{{ block.code }}</pre>
  </section>
</template>

<style scoped>
.plugin-block {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
}

.plugin-block__title {
  display: flex;
  gap: 8px;
  align-items: baseline;
  padding: 10px 14px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0;
  overflow-wrap: anywhere;
}

.plugin-block__title span {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 400;
  color: var(--text-3);
}

.plugin-block__values {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.5;
}

.plugin-block__values > div {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: 10px;
  padding: 4px 14px;
}

.plugin-block__values > div + div,
.plugin-block tbody tr {
  border-top: 1px solid var(--line);
}

.plugin-block dt,
.plugin-block th {
  font-weight: 400;
  color: var(--text-3);
}

.plugin-block dd,
.plugin-block td {
  margin: 0;
  font-family: var(--font-mono);
  overflow-wrap: anywhere;
  color: var(--text-2);
}

.plugin-block__scroll {
  overflow-x: auto;
}

.plugin-block__scroll:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.plugin-block table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
  line-height: 1.5;
  text-align: left;
}

.plugin-block th {
  padding: 6px 14px;
  white-space: nowrap;
}

.plugin-block td {
  min-width: 5.5rem;
  max-width: 26rem;
  padding: 5px 14px;
  vertical-align: top;
  overflow-wrap: break-word;
}

.plugin-block__code {
  margin: 0;
  padding: 10px 14px;
  background: var(--code-bg);
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: var(--code-text);
}
</style>
