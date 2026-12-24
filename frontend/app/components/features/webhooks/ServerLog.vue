<script setup lang="ts">
import type { LogLine } from '~/shared/lib/webhooks/delivery'

// Lines of the server's log, or what to say of an empty one.
defineProps<{ lines: LogLine[], emptyText?: string }>()
</script>

<template>
  <div class="server-log">
    <p v-for="(line, i) in lines" :key="i"><span :class="`server-log__${line.level.toLowerCase()}`">{{ line.level }}</span> {{ line.text }}</p>
    <p v-if="!lines.length" class="server-log__empty">{{ emptyText }}</p>
  </div>
</template>

<style scoped>
.server-log {
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-variant-ligatures: none;
  line-height: 1.65;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

.server-log__warn { color: theme('colors.warn.DEFAULT'); }
.server-log__error { color: theme('colors.err.DEFAULT'); }
.server-log__empty { color: theme('colors.on-dark.secondary'); }
</style>
