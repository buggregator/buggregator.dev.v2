<script setup lang="ts">
import { stencil } from '~/shared/lib/brand/stencil'

// A stencilled line on the aeroplane of the 404 page. Decoration only.
const props = defineProps<{ text: string }>()
const line = computed(() => stencil(props.text))
</script>

<template>
  <svg :viewBox="`0 0 ${line.width} 28`" fill="none" stroke="currentColor" stroke-width="5.6" aria-hidden="true">
    <path v-for="(l, i) in line.letters" :key="i" :transform="`translate(${l.x} 0)`" :d="l.d" />
  </svg>
</template>
