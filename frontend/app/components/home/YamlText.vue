<script setup lang="ts">
import { yamlPieces } from '~/data/home-config'

// A YAML sample, a row for each line, its keys and comments coloured. A class
// given to it goes to every row.
defineOptions({ inheritAttrs: false })
const props = defineProps<{ yaml: string }>()
const rows = computed(() => props.yaml.split('\n').map(yamlPieces))
</script>

<template>
  <span v-for="(row, i) in rows" :key="i" v-bind="$attrs"><span v-for="(p, j) in row" :key="j" :class="p.kind && { key: 'k', comment: 'c' }[p.kind]">{{ p.text }}</span></span>
</template>
