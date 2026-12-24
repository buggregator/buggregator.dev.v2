<script setup lang="ts">
import FeatureSwitch from '~/components/features/page/FeatureSwitch.vue'

// A setting of the server as a switch, with its line of the config.
defineProps<{ label: string, setting: string }>()
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <FeatureSwitch v-model="model" class="mcp-switch">{{ label }} <code>{{ setting }}</code></FeatureSwitch>
</template>

<style scoped>
.mcp-switch code {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 599px) {
  .mcp-switch {
    width: 100%;
  }

  .mcp-switch code {
    display: none;
  }
}
</style>
