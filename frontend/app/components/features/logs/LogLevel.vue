<script setup lang="ts">
import { levelLabel, type LogLevel } from './log-stream'

defineProps<{ level: LogLevel }>()
</script>

<template>
  <span :class="`log-level log-level--${level}`">{{ levelLabel(level) }}</span>
</template>

<style scoped>
.log-level {
  color: #aab2bf;
}

.log-level--info {
  color: #93c5fd;
}

.log-level--warn {
  color: theme('colors.warn.DEFAULT');
}

.log-level--error,
.log-level--fatal {
  color: #fda4af;
}

.log-level--fatal {
  font-weight: 600;
}
</style>
