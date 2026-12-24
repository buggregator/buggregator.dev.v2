<script setup lang="ts">
import PhpText from './PhpText.vue'
import type { CodeRow } from '~/data/dumps-demo'

// Lines of PHP with their numbers; `current` is the line to look at.
defineProps<{ rows: CodeRow[], current?: number }>()
</script>

<template>
  <div v-for="row in rows" :key="row.no" class="code-row" :class="{ 'code-row--current': row.no === current }">
    <span class="code-row__no">{{ row.no }}</span><PhpText :code="row.text" />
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
  color: #aab2bf;
  user-select: none;
}

.code-row--current {
  background: #2b2517;
}

.code-row--current .code-row__no {
  color: #fff;
}

@media (max-width: 767px) {
  .code-row__no {
    width: 32px;
    padding-right: 9px;
  }
}
</style>
