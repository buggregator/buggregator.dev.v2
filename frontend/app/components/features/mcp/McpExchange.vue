<script setup lang="ts">
import { jsonPieces } from '~/shared/lib/mcp/json-pieces'

// What the assistant sends or gets: JSON, with the tool's name before a call.
defineProps<{ title: string, parts: Array<{ tool?: string, value: unknown }> }>()
</script>

<template>
  <div class="exchange">
    <pre v-for="(part, i) in parts" :key="i"><span class="exchange__comment"># {{ title }}</span>{{ '\n' }}<template v-if="part.tool"><b>{{ part.tool }}</b>{{ ' ' }}</template><span v-for="(piece, j) in jsonPieces(part.value)" :key="j" :class="piece.kind && `exchange__${piece.kind}`">{{ piece.text }}</span></pre>
  </div>
</template>

<style scoped>
.exchange {
  display: grid;
  gap: 22px;
  padding: 18px;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

.exchange pre {
  margin: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.7;
  color: theme('colors.code.text');
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.exchange b {
  font-weight: 500;
  color: var(--text);
}

.exchange__comment { color: theme('colors.code.comment'); }
.exchange__keyword { color: theme('colors.code.keyword'); }
.exchange__string { color: theme('colors.code.string'); }

@media (max-width: 767px) {
  .exchange {
    padding: 14px;
  }

  .exchange pre {
    font-size: 12px;
  }
}
</style>
