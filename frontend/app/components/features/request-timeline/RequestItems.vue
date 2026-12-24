<script setup lang="ts">
import { focusSibling } from '~/components/features/page/row-keys'
import { formatMs, type RequestItem } from './orders-page'

// Every item of the request by time. ↑ and ↓ go through the list.
defineProps<{ items: RequestItem[], selectedId: string }>()
const emit = defineEmits<{ pick: [id: string] }>()

const list = ref<HTMLElement | null>(null)

function onKeydown(event: KeyboardEvent) {
  const id = focusSibling(event, '.items__row')?.dataset.item
  if (id) emit('pick', id)
}

/** After a click in the lanes the keyboard goes on from the same item. */
function focus(id: string) {
  list.value?.querySelector<HTMLElement>(`[data-item="${id}"]`)?.focus({ preventScroll: true })
}
defineExpose({ focus })
</script>

<template>
  <ul ref="list" class="items" aria-label="Items by time" @keydown="onKeydown">
    <li v-for="item in items" :key="item.id">
      <button type="button" class="items__row" :data-item="item.id" :aria-pressed="item.id === selectedId" @click="emit('pick', item.id)">
        <span>{{ Math.round(item.startMs) }} ms</span>
        <span>{{ item.kind }}{{ item.times ? ` ×${item.times}` : '' }}</span>
        <span>{{ item.title }}</span>
        <span>{{ item.durationMs ? formatMs(item.durationMs) : '—' }}</span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
.items {
  margin: 0;
  padding: 4px 0 8px;
  border-top: 1px solid var(--line);
  list-style: none;
}

.items__row {
  display: grid;
  grid-template-columns: 66px 56px minmax(0, 1fr) 72px;
  gap: 10px;
  align-items: center;
  width: 100%;
  min-height: 27px;
  padding: 0 20px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.3;
  text-align: left;
  color: var(--text-2);
}

.items__row:hover { background: var(--surface-2); }
.items__row[aria-pressed="true"] {
  background: var(--surface-2);
  box-shadow: inset 3px 0 0 var(--link);
}

.items__row:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.items__row span:not(:nth-child(3)) { color: var(--text-3); }
.items__row[aria-pressed="true"] span { color: var(--text-2); }

.items__row span:first-child,
.items__row span:last-child {
  text-align: right;
}

.items__row span:nth-child(3) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 767px) {
  .items__row {
    min-height: 44px;
  }
}

@media (max-width: 639px) {
  .items__row {
    grid-template-columns: 52px 44px minmax(0, 1fr) 52px;
    gap: 8px;
    padding: 0 14px;
    font-size: 12.5px;
  }
}
</style>
