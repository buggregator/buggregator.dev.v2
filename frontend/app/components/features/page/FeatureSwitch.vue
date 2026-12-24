<script setup lang="ts">
// On or off; the slot says what is switched.
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <button type="button" role="switch" class="switch" :aria-checked="model" @click="model = !model">
    <span class="switch__track" aria-hidden="true" /><slot />
  </button>
</template>

<style scoped>
.switch {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  min-height: 44px;
  border-radius: 6px;
  font-size: 16px;
  text-align: left;
}

.switch:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.switch__track {
  position: relative;
  flex: none;
  width: 42px;
  height: 24px;
  border-radius: 12px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1.5px var(--line-strong);
}

.switch:hover .switch__track {
  box-shadow: inset 0 0 0 1.5px var(--link);
}

/* The knob is the back of the beetle. */
.switch__track::after {
  content: "";
  position: absolute;
  top: 4px;
  left: 4px;
  width: 16px;
  height: 17px;
  border-radius: 4px 4px 8px 8px;
  background: var(--text-2);
  transition: translate 150ms ease;
}

.switch[aria-checked="true"] .switch__track {
  background: var(--action);
  box-shadow: inset 0 0 0 1.5px var(--action);
}

.switch[aria-checked="true"] .switch__track::after {
  background: #fff;
  translate: 18px 0;
}
</style>
