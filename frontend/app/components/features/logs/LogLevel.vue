<script setup lang="ts">
import { levelLabel, type LogLevel } from './log-stream'

defineProps<{ level: LogLevel }>()
</script>

<template>
  <span :class="`log-level log-level--${level}`">{{ levelLabel(level) }}</span>
</template>

<style scoped>
.log-level {
  color: var(--text-3);
}

.log-level--info {
  color: var(--link);
}

.log-level--warn {
  color: theme('colors.warn.DEFAULT');
}

.log-level--error,
.log-level--fatal {
  color: var(--err);
}

.log-level--fatal {
  font-weight: 600;
}
</style>
