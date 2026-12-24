<script setup lang="ts">
// «Stop this request?», as the app asks. The focus starts on Cancel; Esc is Cancel.
type Choice = 'cancel' | 'release' | 'stop'
const emit = defineEmits<{ answer: [Choice] }>()

const uid = useId()
const cancel = ref<HTMLButtonElement | null>(null)
onMounted(() => cancel.value?.focus({ preventScroll: true }))
</script>

<template>
  <div class="stop-dialog" role="alertdialog" :aria-labelledby="`${uid}-title`" :aria-describedby="`${uid}-text`" @keydown.esc.stop="emit('answer', 'cancel')">
    <p :id="`${uid}-title`" class="stop-dialog__title">Stop this request?</p>
    <p :id="`${uid}-text`" class="stop-dialog__text">The script ends here, and the rest of it does not run. To let it finish without pausing again, use Release.</p>
    <div class="stop-dialog__buttons">
      <button ref="cancel" type="button" @click="emit('answer', 'cancel')">Cancel</button>
      <button type="button" @click="emit('answer', 'release')">Release instead</button>
      <button type="button" class="stop-dialog__stop" @click="emit('answer', 'stop')">Stop request</button>
    </div>
  </div>
</template>

<style scoped>
.stop-dialog {
  position: absolute;
  top: calc(100% + 2px);
  left: 8px;
  width: 350px;
  max-width: calc(100% - 16px);
  padding: 14px;
  border: 1px solid var(--line-strong);
  border-radius: 8px;
  background: var(--xd-panel);
  box-shadow: var(--shadow-window);
}

.stop-dialog__title {
  font-size: 14px;
  font-weight: 600;
}

.stop-dialog__text {
  margin: 4px 0 12px;
  font-size: 13px;
  line-height: 1.5;
  color: var(--text-2);
}

.stop-dialog__buttons {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}

.stop-dialog__buttons button {
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--line-strong);
  border-radius: 5px;
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--text);
}

.stop-dialog__buttons button:hover {
  background: var(--xd-line);
}

.stop-dialog__buttons button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.stop-dialog__buttons .stop-dialog__stop {
  border-color: transparent;
  background: var(--err);
  color: var(--on-accent);
}

.stop-dialog__buttons .stop-dialog__stop:hover {
  background: color-mix(in srgb, var(--err) 80%, var(--text));
}

@media (max-width: 767px) {
  .stop-dialog__buttons {
    flex-direction: column;
  }

  .stop-dialog__buttons button {
    height: 44px;
  }
}
</style>
