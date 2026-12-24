<script setup lang="ts">
import PhpText from './PhpText.vue'
import type { CodeRow } from '~/data/dumps-demo'

// Lines of PHP with their numbers; `current` is the line to look at.
defineProps<{ rows: CodeRow[], current?: number }>()
</script>

<template>
  <div v-for="row in rows" :key="row.no" class="code-row" :class="{ 'code-row--current': row.no === current }">
    <span class="code-row__no">{{ row.no }}</span><PhpText :code="row.text" />{{ '\n' }}
  </div>
</template>

<style scoped>
.code-row {
  display: flex;
  min-width: max-content;
  min-height: 1lh;
  padding-right: 12px;
  font-family: "JetBrains Mono", monospace;
}

.code-row__no {
  flex: none;
  width: 46px;
  padding-right: 14px;
  text-align: right;
  color: var(--text-3);
  user-select: none;
}

.code-row--current {
  background: var(--accent-soft);
  box-shadow: inset 3px 0 0 var(--accent);
}

.code-row--current .code-row__no {
  color: var(--text);
}

@media (max-width: 767px) {
  .code-row__no {
    width: 32px;
    padding-right: 9px;
  }
}
</style>
