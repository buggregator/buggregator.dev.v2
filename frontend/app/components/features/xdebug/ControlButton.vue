<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { XDEBUG_ICONS } from './icons'

// A button of the app's debugger bar. `isPicture`: only drawn, for the bar in
// the text of the page. An `isOff` button keeps the focus, so that the
// keyboard does not lose its place when the script ends.
defineProps<{
  icon: keyof typeof XDEBUG_ICONS
  label: string
  tone?: 'primary' | 'danger'
  // The app shows the name of this button; a step has only an icon.
  isNamed?: boolean
  isOff?: boolean
  isPicture?: boolean
}>()
</script>

<template>
  <component
    :is="isPicture ? 'span' : 'button'"
    class="control"
    :class="[tone && `control--${tone}`, { 'control--named': isNamed }]"
    :type="isPicture ? undefined : 'button'"
    :aria-label="isPicture ? undefined : label"
    :title="isPicture ? undefined : label"
    :aria-disabled="isOff || undefined"
  >
    <FeatureIcon :svg="XDEBUG_ICONS[icon]" /><span v-if="isNamed" class="control__name">{{ label }}</span>
  </component>
</template>

<style scoped>
.control {
  --icon-size: 16px;

  display: inline-flex;
  flex: none;
  gap: 6px;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 32px;
  border-radius: 5px;
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  color: #e5e7eb;
}

.control--named {
  width: auto;
  padding: 0 8px;
}

.control--primary {
  background: theme('colors.accent.strong');
  color: #fff;
}

.control--danger {
  color: #fda4af;
}

.control[aria-disabled="true"] {
  opacity: 0.4;
  cursor: not-allowed;
}

button.control:hover { background: var(--xd-line); }
button.control--primary:hover { background: theme('colors.accent.strong-hover'); }
button.control--danger:hover { background: rgba(244, 63, 94, 0.14); }

.control:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

@media (max-width: 1199px) {
  .control:not(.control--primary) .control__name {
    display: none;
  }
}

@media (max-width: 999px) {
  .control .control__name {
    display: none;
  }
}

@media (max-width: 767px) {
  .control {
    min-width: 44px;
    height: 44px;
    padding: 0;
  }

  span.control {
    min-width: 38px;
  }
}
</style>
