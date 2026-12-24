<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { formatCount, formatMs, topFunctions, type ProfiledFunction, type TopOrder } from './profile'
import { HOT_FUNCTION } from './report-story'

// The top functions of the slow run. A bar shows both times, the order and
// the number follow the choice.
const props = defineProps<{ functions: ProfiledFunction[], total: number }>()

const ORDERS: Array<{ value: TopOrder, label: string }> = [
  { value: 'total', label: 'With everything it called' },
  { value: 'own', label: 'Its own time' },
]
const order = ref<TopOrder>('total')
const rows = computed(() => topFunctions(props.functions, order.value, 9))
const width = (ms: number) => `${ms / props.total * 100}%`
</script>

<template>
  <div class="top">
    <div class="top__head">
      <SegmentedButtons v-model="order" :options="ORDERS" label="Sort by" />
      <p><span class="top__key" />with calls <span class="top__key top__key--own" />its own time</p>
    </div>
    <ol>
      <li v-for="row in rows" :key="row.name" :class="{ 'top__row--hot': row.name === HOT_FUNCTION }">
        <b>{{ row.name }}</b>
        <span class="top__bar" aria-hidden="true"><i :style="{ width: width(row.total) }" /><i class="top__own" :style="{ width: width(row.own) }" /></span>
        <span class="top__time">{{ formatMs(row[order]) }}</span>
        <span class="top__calls">{{ formatCount(row.calls) }}×</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.top__head {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  font-size: 14px;
  color: var(--text-2);
}

.top__key {
  display: inline-block;
  width: 12px;
  height: 12px;
  margin: 0 7px 0 14px;
  border-radius: 3px;
  background: var(--line-strong);
  vertical-align: -1px;
}

.top__key--own {
  background: var(--accent);
}

.top ol {
  display: grid;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.top li {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr) 90px 76px;
  gap: 16px;
  align-items: center;
  padding: 8px 14px;
  border-radius: 9px;
  font-size: 14px;
  line-height: 1.6;
}

.top .top__row--hot {
  background: theme('colors.landing-elevated');
  box-shadow: inset 0 0 0 1px theme('colors.landing-border-hover');
}

.top b {
  overflow: hidden;
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-weight: 500;
  font-variant-ligatures: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.top__bar {
  position: relative;
  height: 20px;
}

.top__bar i {
  position: absolute;
  inset: 0 auto 0 0;
  min-width: 2px;
  border-radius: 3px;
  background: var(--line-strong);
}

.top__bar .top__own {
  background: var(--accent);
}

.top__time,
.top__calls {
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.top__time {
  font-weight: 600;
}

.top__calls {
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 1199px) {
  .top li {
    grid-template-columns: 250px minmax(0, 1fr) 84px 70px;
  }
}

@media (max-width: 767px) {
  .top__key:first-child {
    margin-left: 0;
  }

  .top li {
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: 4px 12px;
    padding: 8px 10px;
  }

  .top__bar {
    grid-row: 2;
    grid-column: 1 / -1;
    height: 12px;
  }
}
</style>
