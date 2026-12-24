<script setup lang="ts">
import DumpNode from './DumpNode.vue'
import ScrollBox from './ScrollBox.vue'
import type { Access, DumpValue } from '~/shared/lib/dumps/tree'

// A dump as a tree in its box. `mark`: the properties to light up.
defineProps<{ value: DumpValue, open: ReadonlySet<string>, mark?: Access | null, isWrapped?: boolean }>()
defineEmits<{ toggle: [path: string] }>()
</script>

<template>
  <ScrollBox
    class="dump-tree"
    :class="[{ 'dump-tree--wrapped': isWrapped }, mark && `dump-tree--${mark}`]"
    role="group"
    :label="`Dump of ${value.text}`"
  >
    <DumpNode :value="value" :open="open" @toggle="$emit('toggle', $event)" />
  </ScrollBox>
</template>

<style scoped>
.dump-tree {
  padding: 11px 12px;
  border: 1px solid #374151;
  border-radius: 7px;
  background: #111827;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.7;
  white-space: nowrap;
  color: #e5e7eb;
}

.dump-tree--wrapped {
  white-space: normal;
  overflow-wrap: anywhere;
}

.dump-tree--public :deep(.dump-node__public),
.dump-tree--protected :deep(.dump-node__protected),
.dump-tree--private :deep(.dump-node__private) {
  border-radius: 2px;
  background: rgba(96, 165, 250, 0.32);
  box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.32);
  color: #fff;
}

@media (max-width: 767px) {
  .dump-tree {
    padding: 12px;
    font-size: 12px;
  }
}
</style>
