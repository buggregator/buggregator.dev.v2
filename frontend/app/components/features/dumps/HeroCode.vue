<script setup lang="ts">
import CodeRows from './CodeRows.vue'
import FileBar from './FileBar.vue'
import ScrollBox from './ScrollBox.vue'
import { CALLS, CALL_LINE, controllerRows } from '~/data/dumps-demo'
import type { CallId } from '~/shared/lib/dumps/hero'

// The controller of the shop; the visitor picks what stands on line 11.
const props = defineProps<{ call: CallId }>()
const emit = defineEmits<{ pick: [call: CallId] }>()

const rows = computed(() => controllerRows(CALLS.find(c => c.id === props.call)!.code))

const buttons = ref<HTMLButtonElement[]>([])
defineExpose({ focusCall: () => buttons.value.find(b => b.dataset.call === props.call)?.focus({ preventScroll: true }) })
</script>

<template>
  <div class="hero-code">
    <FileBar folder="/app/src/" file="OrderController.php" />
    <ScrollBox class="hero-code__source" label="OrderController.php"><CodeRows :rows="rows" :current="CALL_LINE" /></ScrollBox>
    <div class="hero-code__calls" role="group" aria-label="What to write on line 11">
      <span>Line {{ CALL_LINE }}</span>
      <button v-for="{ id, label } in CALLS" :key="id" ref="buttons" type="button" :data-call="id" :aria-pressed="call === id" @click="emit('pick', id)">{{ label }}</button>
    </div>
  </div>
</template>

<style scoped>
.hero-code {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.hero-code__source {
  flex: 1;
  padding: 12px 0;
  font-size: 12.5px;
  line-height: 25px;
}

.hero-code__calls {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  padding: 14px 16px;
  border-top: 1px solid #374151;
}

.hero-code__calls span {
  width: 100%;
  font-size: 13px;
  color: #c3cad5;
}

.hero-code__calls button {
  min-height: 34px;
  padding: 0 10px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-surface');
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  font-weight: 500;
  color: theme('colors.code.text');
}

.hero-code__calls button:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.hero-code__calls button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  color: #fff;
}

.hero-code__calls button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

@media (max-width: 767px) {
  .hero-code__source {
    font-size: 11.5px;
  }

  .hero-code__calls button {
    min-height: 44px;
  }
}
</style>
