<script setup lang="ts">
import { pixelBug } from './pixel-bug'

// The figure of a project, as the app draws it; `*` is «All».
const props = defineProps<{ projectKey: string, isLight?: boolean }>()

const cell = (x: number, y: number) => `M${x} ${y}h1v1h-1z`
const bug = computed(() => pixelBug(props.projectKey))
const colors = computed(() => bug.value.hue[props.isLight ? 'light' : 'dark'])
const body = computed(() => bug.value.cells.map(([x, y]) => cell(x, y)).join(''))
const eyes = computed(() => cell(2, bug.value.eyeRow) + cell(4, bug.value.eyeRow))
</script>

<template>
  <svg class="project-bug" viewBox="0 0 7 7" shape-rendering="crispEdges" aria-hidden="true" focusable="false">
    <path :fill="colors.tile" d="M0 0h7v7H0z" />
    <path :fill="colors.ink" :d="body" />
    <path :fill="colors.eye" :d="eyes" />
  </svg>
</template>

<style scoped>
.project-bug {
  display: block;
  flex: none;
  width: var(--bug-size, 22px);
  height: var(--bug-size, 22px);
  border-radius: 3px;
}
</style>
