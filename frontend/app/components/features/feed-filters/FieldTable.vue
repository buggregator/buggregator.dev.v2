<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { EVENT_KINDS, fate, FIELD_COLUMNS, type FieldKey } from '~/data/feed-filters-demo'

// Which event carries which field, and so what a filter does to it.
const MODES = [{ value: false, label: 'Keep one value' }, { value: true, label: 'Hide one value' }]
const FATES = { compared: '', gone: 'ff-label--error', stays: 'ff-label--good' }

const hides = ref(false)
const field = ref<FieldKey>('host')
const name = computed(() => FIELD_COLUMNS.find(c => c.key === field.value)!.name)
const rows = computed(() => EVENT_KINDS.map(kind => ({ ...kind, fate: fate(kind.fields, field.value, hides.value) })))
const without = computed(() => rows.value.filter(r => r.fate !== 'compared').length)
</script>

<template>
  <div class="field-table">
    <div class="field-table__top">
      <SegmentedButtons v-model="hides" :options="MODES" label="Kind of filter" />
      <p aria-live="polite">
        <span v-if="field === 'env' && !hides"><b>Only Sentry sends an environment.</b> Keep <code>env = local</code>, and all your logs are gone.</span>
        <span v-else>{{ without }} of {{ rows.length }} kinds carry no {{ name }}. <b>{{ hides ? 'Hide one value, and they all stay.' : 'Keep one value, and they are gone.' }}</b></span>
      </p>
    </div>
    <div class="field-table__scroll">
      <table>
        <thead>
          <tr>
            <td><span class="sr-only">Kind of event</span></td>
            <th v-for="column in FIELD_COLUMNS" :key="column.key" scope="col">
              <button type="button" :aria-pressed="field === column.key" @click="field = column.key">{{ column.label }}</button>
            </th>
            <td><span class="sr-only">Result</span></td>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.label" :class="{ 'field-table__gone': row.fate === 'gone' }">
            <th scope="row"><span><FeatureIcon :svg="row.svg" /><span>{{ row.label }}</span></span></th>
            <td v-for="column in FIELD_COLUMNS" :key="column.key" :class="{ 'field-table__current': field === column.key }">
              <template v-if="row.fields.includes(column.key)"><i class="field-table__dot" /><span class="sr-only">yes</span></template>
              <template v-else><span class="field-table__none" aria-hidden="true">–</span><span class="sr-only">no</span></template>
            </td>
            <td><span class="ff-label" :class="FATES[row.fate]">{{ row.fate }}</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.field-table {
  padding: 22px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.field-table__top {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 28px;
  align-items: center;
  margin-bottom: 16px;
}

.field-table__top p {
  display: flex;
  flex: 1 1 340px;
  align-items: center;
  min-height: 48px;
  font-size: 16px;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.field-table__scroll {
  position: relative;
  overflow-x: auto;
}

.field-table table {
  width: 100%;
  min-width: 860px;
  border-collapse: collapse;
  font-size: 15px;
}

.field-table thead button {
  width: 100%;
  min-height: 44px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 14.5px;
  font-weight: 500;
  color: theme('colors.code.text');
}

.field-table thead button:hover {
  background: theme('colors.landing-elevated');
  color: var(--text);
}

.field-table thead button[aria-pressed="true"] {
  border-color: transparent;
  background: var(--info-bg);
  box-shadow: inset 0 0 0 2px var(--action);
  color: var(--text);
}

.field-table thead button:focus-visible {
  outline-offset: -3px;
}

.field-table tbody tr {
  border-top: 1px solid theme('colors.landing-border');
}

.field-table tbody th {
  font-weight: 500;
  text-align: left;
  white-space: nowrap;
}

.field-table tbody th > span {
  --icon-size: 18px;

  display: flex;
  gap: 10px;
  align-items: center;
  padding: 9px 8px;
}

.field-table tbody .feature-icon {
  color: theme('colors.on-dark.secondary');
}

.field-table tbody td {
  padding: 7px 8px;
  text-align: center;
}

.field-table tbody td:last-child {
  text-align: right;
}

.field-table__dot {
  display: inline-block;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: var(--line-strong);
  vertical-align: -1px;
}

.field-table__none {
  color: theme('colors.on-dark.secondary');
}

.field-table__current {
  background: theme('colors.accent.subtle');
}

.field-table__current .field-table__dot {
  background: theme('colors.accent.DEFAULT');
}

.field-table__gone th {
  color: var(--text-3);
}

.field-table__gone th > span > span:last-child {
  text-decoration: line-through;
}

@media (max-width: 767px) {
  .field-table {
    padding: 14px;
  }

  .field-table table {
    min-width: 760px;
  }

  /* The kinds stay in sight while the fields scroll. */
  .field-table tbody th {
    position: sticky;
    left: 0;
    z-index: 1;
    background: theme('colors.landing-surface');
  }
}
</style>
