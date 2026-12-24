<script setup lang="ts">
import { yamlPieces } from '~/data/home-config'

// A YAML sample with its keys coloured, as text.
const props = defineProps<{ yaml: string }>()
const pieces = computed(() => yamlPieces(props.yaml))
</script>

<template>
  <span v-for="(p, i) in pieces" :key="i" :class="p.kind && `is-${p.kind}`">{{ p.text }}</span>
</template>
