<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import type { CodeLang } from '~/shared/lib/code/code-pieces'

// A sample to read, not to copy: an output, a setting, an error.
defineProps<{ code: string, lang: CodeLang, mark?: string }>()
</script>

<template>
  <div class="code-box"><CodeSample :code="code" :lang="lang" :mark="mark" /></div>
</template>

<style scoped>
.code-box {
  min-width: 0;
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}
</style>
