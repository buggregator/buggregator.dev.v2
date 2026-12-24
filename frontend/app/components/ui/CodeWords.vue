<script setup lang="ts">
// A sentence with `code` in backticks.
const props = defineProps<{ text: string }>()
const parts = computed(() => props.text.split('`'))
</script>

<template>
  <template v-for="(part, i) in parts" :key="i"><code v-if="i % 2" class="code-word">{{ part }}</code><template v-else>{{ part }}</template></template>
</template>

<style scoped>
.code-word {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.88em;
  font-variant-ligatures: none;
  color: theme('colors.code.text');
}
</style>
