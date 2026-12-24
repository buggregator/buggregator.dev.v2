<script setup lang="ts">
import { changeOf, formatCount, formatMemory, formatMs, type ComparedFunction, type Pair, type Runs } from './profile'

// The comparison of the slow run with both fixes in, as the app shows it for
// two profiles. Red and green never stand alone: the change is in words too.
const props = defineProps<{ functions: ComparedFunction[], runs: Runs }>()

const cell = (label: string, pair: Pair, format: (n: number) => string) =>
  ({ label, before: format(pair[0]), after: format(pair[1]), change: changeOf(pair) })

const rows = props.functions.map(f => ({
  name: f.name,
  cells: [cell('Wall time', f.time, formatMs), cell('Calls', f.calls, formatCount), cell('Memory', f.memory, formatMemory)],
}))
</script>

<template>
  <div class="comparison">
    <p class="comparison__runs">
      <span><i />Base, {{ formatMs(runs.none.ms) }}</span>
      <span><i class="comparison__second" />Compare, {{ formatMs(runs.both.ms) }}</span>
    </p>
    <table>
      <thead>
        <tr><th scope="col">Function</th><th scope="col">Wall time</th><th scope="col">Calls</th><th scope="col">Memory</th></tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.name">
          <th scope="row">{{ row.name }}</th>
          <td v-for="{ label, before, after, change } in row.cells" :key="label" :data-label="label">
            <span>{{ before }} <span class="comparison__arrow">→</span> <b>{{ after }}</b></span>
            <em :class="change.kind && `comparison__${change.kind}`">{{ change.text }}</em>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <p class="comparison-note">
    <b>The second row is worth a look.</b> <code>formatCurrency</code> still runs 4,015 times, but takes 5.5 ms instead of 61.2. A new formatter is slow on its first price too.
  </p>
</template>

<style scoped>
.comparison {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.comparison__runs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 20px;
  padding: 14px 20px;
  border-bottom: 1px solid theme('colors.landing-border');
  font-size: 14px;
  color: var(--text-2);
}

.comparison__runs i {
  display: inline-block;
  width: 12px;
  height: 12px;
  margin-right: 7px;
  border-radius: 50%;
  background: var(--err);
  vertical-align: -1px;
}

.comparison__runs .comparison__second {
  background: var(--blue-400);
}

.comparison table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  line-height: 1.6;
}

.comparison thead th {
  padding: 10px 20px;
  font-size: 13px;
  font-weight: 500;
  text-align: right;
  color: theme('colors.on-dark.secondary');
}

.comparison thead th:first-child,
.comparison tbody th {
  text-align: left;
}

.comparison tbody th {
  padding: 12px 20px;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  font-variant-ligatures: none;
}

.comparison tbody tr {
  border-top: 1px solid theme('colors.landing-border');
}

.comparison tbody tr:nth-child(2) {
  background: theme('colors.landing-elevated');
}

.comparison td {
  padding: 12px 20px;
  text-align: right;
  white-space: nowrap;
}

.comparison__arrow {
  margin: 0 4px;
  color: theme('colors.on-dark.secondary');
}

.comparison td b {
  font-weight: 600;
}

.comparison em {
  display: inline-block;
  width: 124px;
  font-style: normal;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.comparison .comparison__better { color: theme('colors.ok.DEFAULT'); }
.comparison .comparison__worse { color: theme('colors.err.DEFAULT'); }

.comparison-note {
  max-width: 46em;
  margin-top: 20px;
  font-size: 15.5px;
  line-height: 1.6;
  color: theme('colors.code.text');
}

.comparison-note b {
  color: var(--text);
}

.comparison-note code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
}

@media (max-width: 1199px) {
  .comparison td {
    padding: 12px 10px;
  }

  .comparison thead th:not(:first-child) {
    padding-inline: 10px;
  }

  .comparison em {
    display: block;
    width: auto;
  }
}

/* Narrow: a function is a block of three lines. */
@media (max-width: 767px) {
  .comparison__runs {
    padding: 12px 16px;
  }

  .comparison thead {
    display: none;
  }

  .comparison tbody tr {
    display: block;
    padding: 12px 16px;
  }

  .comparison tbody th {
    display: block;
    padding: 0 0 6px;
  }

  .comparison td {
    display: flex;
    gap: 8px;
    justify-content: space-between;
    padding: 2px 0;
  }

  .comparison td::before {
    content: attr(data-label);
    margin-right: auto;
    color: theme('colors.on-dark.secondary');
  }

  .comparison em {
    width: 108px;
  }
}
</style>
