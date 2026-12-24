<script setup lang="ts">
// A setting of the server as a switch, with its line of the config.
defineProps<{ label: string, setting: string }>()
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <button type="button" role="switch" class="switch" :aria-checked="model" @click="model = !model">
    <span class="switch__track" aria-hidden="true" />{{ label }} <code>{{ setting }}</code>
  </button>
</template>

<style scoped>
.switch {
  display: flex;
  gap: 10px;
  align-items: center;
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.landing-base');
  font-size: 14.5px;
  font-weight: 500;
}

.switch:hover {
  background: theme('colors.landing-elevated');
}

.switch:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.switch code {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  color: theme('colors.on-dark.secondary');
}

.switch__track {
  position: relative;
  flex: none;
  width: 34px;
  height: 20px;
  border-radius: 10px;
  background: #4b5563;
}

.switch__track::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #fff;
  transition: left 150ms ease;
}

.switch[aria-checked="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
}

.switch[aria-checked="true"] .switch__track {
  background: theme('colors.accent.strong');
}

.switch[aria-checked="true"] .switch__track::after {
  left: 17px;
}

@media (prefers-reduced-motion: reduce) {
  .switch__track::after {
    transition: none;
  }
}

@media (max-width: 599px) {
  .switch {
    width: 100%;
  }

  .switch code {
    display: none;
  }
}
</style>
