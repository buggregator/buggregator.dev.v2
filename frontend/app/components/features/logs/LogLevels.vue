<script setup lang="ts">
import LogLevel from './LogLevel.vue'
import { LEVEL_ROWS } from './levels'

// Which level of each sender becomes which of the six. On a phone every row
// is a block, so the roles of the table are written out.
</script>

<template>
  <table class="levels" role="table">
    <thead role="rowgroup">
      <tr role="row">
        <th scope="col" role="columnheader">Monolog</th>
        <td class="levels__arrow" aria-hidden="true" />
        <th scope="col" role="columnheader">Buggregator</th>
        <td class="levels__arrow" aria-hidden="true" />
        <th scope="col" role="columnheader">OpenTelemetry</th>
        <th scope="col" role="columnheader">Sentry</th>
      </tr>
    </thead>
    <tbody role="rowgroup">
      <tr v-for="row in LEVEL_ROWS" :key="row.level" role="row">
        <td role="cell">
          <span v-if="row.monolog.length" class="levels__names" data-sender="Monolog"><code v-for="name in row.monolog" :key="name">{{ name }}</code></span>
          <span v-else class="levels__none">Monolog has none</span>
        </td>
        <td class="levels__arrow" aria-hidden="true">→</td>
        <th scope="row" role="rowheader"><LogLevel :level="row.level" /></th>
        <td class="levels__arrow" aria-hidden="true">←</td>
        <td role="cell"><span class="levels__names" data-sender="OTel"><code v-for="number in row.otel" :key="number">{{ number }}</code></span></td>
        <td role="cell"><span class="levels__names" data-sender="Sentry"><code>{{ row.sentry }}</code></span></td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.levels {
  width: 100%;
  overflow: hidden;
  border-collapse: separate;
  border-spacing: 0;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.levels :is(th, td) {
  height: 56px;
  padding: 0 20px;
  border-top: 1px solid theme('colors.landing-border');
  text-align: left;
}

.levels thead :is(th, td) {
  height: 46px;
  border: 0;
  background: theme('colors.landing-base');
  font-size: 14px;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.levels tbody th {
  font-size: 17px;
  font-weight: 600;
  white-space: nowrap;
}

.levels .levels__arrow {
  width: 46px;
  padding: 0;
  color: theme('colors.on-dark.secondary');
}

.levels__names {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.levels__names code {
  padding: 2px 9px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 4px;
  background: theme('colors.landing-deepest');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  line-height: 20px;
  color: theme('colors.code.text');
}

.levels__none {
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 639px) {
  .levels,
  .levels tbody {
    display: block;
  }

  .levels thead {
    display: none;
  }

  .levels tr {
    display: grid;
    grid-template-columns: 62px minmax(0, 1fr);
    gap: 6px 12px;
    padding: 12px 14px;
    border-top: 1px solid theme('colors.landing-border');
  }

  .levels tr:first-child {
    border-top: 0;
  }

  .levels :is(th, td) {
    grid-column: 2;
    height: auto;
    padding: 0;
    border: 0;
  }

  .levels tbody th {
    grid-row: 1 / 4;
    grid-column: 1;
  }

  .levels .levels__arrow {
    display: none;
  }

  .levels__names::before {
    content: attr(data-sender);
    width: 62px;
    font-size: 13px;
    line-height: 26px;
    color: theme('colors.on-dark.secondary');
  }
}
</style>
