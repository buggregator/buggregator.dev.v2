<script setup lang="ts">
import { formatMs, type RequestItem } from './orders-page'

// The picked item: when it started, how long it took and which line sent it.
const props = defineProps<{ item: RequestItem }>()

const facts = computed(() => {
  const { startMs, durationMs, times, sumMs, line } = props.item
  return [
    { name: 'Starts at', value: `${Math.round(startMs)} ms` },
    durationMs ? { name: times ? 'Took together' : 'Took', value: formatMs(sumMs ?? durationMs) } : null,
    times ? { name: 'Times', value: times } : null,
    line ? { name: 'Line', value: `OrderController.php:${line}` } : null,
  ].filter(fact => fact !== null)
})
</script>

<template>
  <div class="item-detail">
    <h3>Selected</h3>
    <p>{{ item.title }}</p>
    <dl>
      <div v-for="fact in facts" :key="fact.name"><dt>{{ fact.name }}</dt><dd>{{ fact.value }}</dd></div>
    </dl>
  </div>
</template>

<style scoped>
.item-detail {
  flex: 1;
  padding: 14px 20px 18px;
}

.item-detail p {
  margin-top: 6px;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-variant-ligatures: none;
  font-weight: 500;
  line-height: 1.5;
}

.item-detail dl {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 24px;
  margin: 10px 0 0;
}

.item-detail dt {
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--text-3);
}

.item-detail dd {
  margin: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.6;
}

@media (max-width: 639px) {
  .item-detail {
    padding-right: 14px;
    padding-left: 14px;
  }
}
</style>
