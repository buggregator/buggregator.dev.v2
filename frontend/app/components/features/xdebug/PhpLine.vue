<script setup lang="ts">
import { phpTokens } from './php-tokens'

// One line of PHP in the colours of the app's code window, as text.
const props = defineProps<{ text: string }>()
const tokens = computed(() => phpTokens(props.text))
</script>

<template>
  <code class="php-line"><span v-for="(token, i) in tokens" :key="i" :class="token.kind && `php-line__${token.kind}`">{{ token.text }}</span>{{ text ? '' : ' ' }}</code>
</template>

<style scoped>
.php-line {
  font-family: "JetBrains Mono", monospace;
  font-variant-ligatures: none;
  white-space: pre;
}

.php-line__keyword { color: theme('colors.code.keyword'); }
.php-line__variable { color: theme('colors.code.text'); }
.php-line__string { color: theme('colors.code.string'); }
.php-line__call { color: theme('colors.code.number'); }
.php-line__type { color: var(--code-num); }
</style>
