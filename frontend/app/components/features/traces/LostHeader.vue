<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import SourceTag from './SourceTag.vue'
import TraceStatus from './TraceStatus.vue'
import { CHECKOUT, HEADER_CASES } from './trace-story'

// checkout calls payments with the header, without it, or with one the other
// SDK does not read, and what the list of traces shows then.
const options = HEADER_CASES.map(({ id, label }) => ({ value: id, label }))
const chosen = ref(HEADER_CASES[0]!.id)
const current = computed(() => HEADER_CASES.find(c => c.id === chosen.value)!)
const isCut = computed(() => current.value.rows.length > 1)
</script>

<template>
  <div class="header-demo">
    <div class="header-demo__head">
      <h3>checkout calls payments</h3>
      <SegmentedButtons v-model="chosen" :options="options" label="Header" />
    </div>

    <div class="path">
      <div class="service"><i style="background: #a78bfa" />gateway<small>{{ CHECKOUT }}</small></div>
      <div class="wire"><span>traceparent: 00-7c1e…9a64-a1a1…a1a1-01</span><em>trace id, span id</em></div>
      <div class="service"><i style="background: #22d3ee" />checkout<small>place_order</small></div>
      <div class="wire" :class="{ 'wire--cut': isCut }"><span>{{ current.header }}</span><em>{{ current.hint }}</em></div>
      <div class="service"><i style="background: var(--accent)" />payments<small>{{ current.callee }}</small></div>
    </div>

    <table class="rows">
      <caption class="sr-only">The list of traces</caption>
      <thead>
        <tr><th scope="col">Status</th><th scope="col">Request</th><th scope="col">Service</th><th scope="col">Source</th><th scope="col">Spans</th><th scope="col">Errors</th><th scope="col">Duration</th></tr>
      </thead>
      <tbody>
        <tr v-for="row in current.rows" :key="row.name">
          <td class="rows__status"><TraceStatus :is-failed="row.errors > 0" :word="row.errors ? 'error' : 'ok'" /></td>
          <td class="rows__name">{{ row.name }}</td>
          <td class="rows__services">{{ row.services }}</td>
          <td class="rows__extra"><SourceTag :source="row.source" /></td>
          <td class="rows__extra">{{ row.spans }} spans</td>
          <td class="rows__extra" :class="row.errors ? 'rows__errors' : 'rows__muted'">{{ row.errors ? `${row.errors} errors` : '—' }}</td>
          <td class="rows__time">{{ row.duration }}</td>
        </tr>
      </tbody>
    </table>

    <p class="header-demo__text" aria-live="polite">
      <template v-if="chosen === 'sent'">One row in the list. The error and the call behind it are in the same trace.</template>
      <template v-else-if="chosen === 'lost'">Two rows that know nothing of each other. The failed one does not say why, and the slow one looks fine.</template>
      <template v-else>OpenTelemetry sends <code>traceparent</code>. The Sentry PHP SDK reads <code>sentry-trace</code>. Two lines of code join them: “Sentry after OTel” below.</template>
    </p>
  </div>
</template>

<style scoped>
.header-demo {
  padding: 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-deepest');
}

.header-demo__head {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 26px;
}

.header-demo__head h3 {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.path {
  display: grid;
  grid-template-columns: minmax(0, 150px) minmax(0, 1fr) minmax(0, 150px) minmax(0, 1fr) minmax(0, 150px);
  align-items: center;
}

.service {
  padding: 12px 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.landing-surface');
  font-weight: 500;
}

.service i {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 8px;
  border-radius: 3px;
}

.service small {
  display: block;
  margin-top: 2px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-weight: 400;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.wire {
  position: relative;
  height: 74px;
  color: theme('colors.ok.DEFAULT');
}

.wire--cut {
  color: theme('colors.err.DEFAULT');
}

.wire::before {
  content: "";
  position: absolute;
  top: 37px;
  right: 9px;
  left: 0;
  border-top: 2px solid currentColor;
}

.wire--cut::before {
  border-top-style: dashed;
}

.wire::after {
  content: "";
  position: absolute;
  top: 32px;
  right: 1px;
  border: 6px solid transparent;
  border-right: 0;
  border-left: 9px solid currentColor;
}

.wire span,
.wire em {
  position: absolute;
  right: 16px;
  left: 10px;
  text-align: center;
}

.wire span {
  top: 4px;
  overflow: hidden;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wire em {
  top: 46px;
  font-size: 13px;
  font-style: normal;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.rows {
  display: block;
  margin-top: 26px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
  font-size: 13px;
}

.rows :is(thead, tbody) {
  display: block;
}

.rows tr {
  display: grid;
  grid-template-columns: 76px minmax(0, 1.3fr) minmax(0, 1.5fr) 100px 80px 88px 72px;
  gap: 12px;
  align-items: center;
  min-height: 42px;
  padding: 6px 14px;
}

.rows thead tr {
  min-height: 34px;
  background: var(--surface-2);
  color: var(--text-3);
}

.rows th {
  font-weight: 400;
  text-align: left;
}

.rows tbody tr + tr {
  border-top: 1px solid var(--line);
}

.rows td {
  font-family: "JetBrains Mono", monospace;
  font-variant-ligatures: none;
}

.rows :is(th, td):nth-child(n + 5) {
  text-align: right;
}

.rows__name,
.rows__time {
  font-weight: 500;
}

.rows__services,
.rows__muted {
  color: var(--text-3);
}

.rows__errors {
  color: theme('colors.err.DEFAULT');
}

.header-demo__text {
  min-height: 48px;
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.code.text');
}

.header-demo__text code {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
}

@media (max-width: 899px) {
  .path {
    grid-template-columns: minmax(0, 1fr);
  }

  .wire {
    height: 66px;
    margin-left: 22px;
  }

  .wire::before {
    top: 2px;
    right: auto;
    bottom: 10px;
    border-top: 0;
    border-left: 2px solid currentColor;
  }

  .wire--cut::before {
    border-left-style: dashed;
  }

  .wire::after {
    top: auto;
    right: auto;
    bottom: 0;
    left: -5px;
    border: 6px solid transparent;
    border-top: 9px solid currentColor;
    border-bottom: 0;
  }

  .wire span,
  .wire em {
    right: 0;
    left: 18px;
    text-align: left;
  }

  .wire span {
    top: 9px;
  }

  .wire em {
    top: 31px;
  }
}

@media (max-width: 639px) {
  .header-demo {
    padding: 16px;
  }

  .header-demo__head :deep(.segments) {
    width: 100%;
  }

  .header-demo__head :deep(.segments__button) {
    flex: 1;
    padding: 0 6px;
  }

  .rows thead,
  .rows .rows__extra {
    display: none;
  }

  .rows tr {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 2px 10px;
    padding: 10px 12px;
  }

  .rows__name { order: 1; }
  .rows__time { order: 2; }
  .rows__status { order: 3; }

  .rows .rows__services {
    order: 4;
    text-align: right;
  }
}
</style>
