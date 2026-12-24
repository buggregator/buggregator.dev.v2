<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { IDE_ICONS } from './ide-icons'

// The files of the shop, for the look of the IDE only.
const FILES = [
  { name: 'src', depth: 0, isFolder: true },
  { name: 'Http', depth: 1, isFolder: true },
  { name: 'Payment', depth: 1, isFolder: true },
  { name: 'Charge', depth: 2 },
  { name: 'PaymentClient', depth: 2, isOpen: true },
  { name: 'PaymentTimeout', depth: 2 },
  { name: 'Mail', depth: 1, isFolder: true },
  { name: 'tests', depth: 0, isFolder: true },
  { name: '.env', depth: 0 },
]
</script>

<template>
  <div class="tree" aria-hidden="true">
    <div v-for="file in FILES" :key="file.name" :class="{ 'tree__file--open': file.isOpen }" :style="{ paddingLeft: `${[14, 28, 44][file.depth]}px` }">
      <FeatureIcon v-if="file.isFolder" :svg="IDE_ICONS.folder" /><FeatureIcon v-else name="file" />{{ file.name }}
    </div>
  </div>
</template>

<style scoped>
.tree {
  --icon-size: 15px;

  padding: 12px 0;
  overflow: hidden;
  border-right: 1px solid var(--line);
  background: var(--surface-2);
  font-size: 13px;
  line-height: 27px;
  color: var(--text-2);
}

.tree > div {
  display: flex;
  gap: 7px;
  align-items: center;
  padding-right: 14px;
  white-space: nowrap;
}

.tree .tree__file--open {
  background: var(--info-line);
  color: var(--text);
}

@media (max-width: 1199px) {
  .tree {
    display: none;
  }
}
</style>
