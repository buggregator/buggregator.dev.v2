<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { LOCK_TEXTS } from '~/data/dumps-demo'
import type { Lock } from '~/shared/lib/dumps/hero'

// Continue and Stop of a script that waits in ray()->pause(). Once it does
// not wait any more, both are off: the parent takes the focus elsewhere.
defineProps<{ lock: Lock }>()
const emit = defineEmits<{ release: [lock: 'continued' | 'stopped'] }>()

const first = ref<HTMLButtonElement | null>(null)
defineExpose({ focus: () => first.value?.focus({ preventScroll: true }) })
</script>

<template>
  <div>
    <div class="pause-buttons">
      <button ref="first" type="button" :disabled="lock !== 'paused'" @click="emit('release', 'continued')"><FeatureIcon name="play" />Continue</button>
      <button type="button" :disabled="lock !== 'paused'" @click="emit('release', 'stopped')"><i aria-hidden="true" />Stop execution</button>
    </div>
    <p class="pause-buttons__state" :class="`pause-buttons__state--${lock}`">{{ LOCK_TEXTS[lock] }}</p>
  </div>
</template>

<style scoped>
.pause-buttons {
  display: flex;
}

.pause-buttons button {
  --icon-size: 15px;

  display: inline-flex;
  gap: 9px;
  align-items: center;
  min-height: 42px;
  padding: 0 18px;
  border: 1px solid var(--line-strong);
  background: var(--bg);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.pause-buttons button:first-child {
  border-radius: 99px 0 0 99px;
}

.pause-buttons button:last-child {
  border-left: 0;
  border-radius: 0 99px 99px 0;
}

.pause-buttons button:hover:not(:disabled) {
  background: var(--line);
}

.pause-buttons button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pause-buttons button:focus-visible {
  z-index: 1;
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.pause-buttons .feature-icon {
  color: theme('colors.ok.DEFAULT');
}

.pause-buttons i {
  width: 12px;
  height: 12px;
  background: var(--err);
}

.pause-buttons__state {
  margin-top: 9px;
  font-size: 13px;
  color: var(--text-2);
}

.pause-buttons__state--continued { color: theme('colors.ok.DEFAULT'); }
.pause-buttons__state--stopped { color: var(--err); }

@media (max-width: 767px) {
  .pause-buttons button {
    min-height: 46px;
    padding: 0 14px;
  }
}
</style>
