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
  border: 1px solid #4b5563;
  border-radius: 8px;
  background: var(--xd-panel);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

.stop-dialog__title {
  font-size: 14px;
  font-weight: 600;
}

.stop-dialog__text {
  margin: 4px 0 12px;
  font-size: 13px;
  line-height: 1.5;
  color: #d1d5db;
}

.stop-dialog__buttons {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}

.stop-dialog__buttons button {
  height: 32px;
  padding: 0 10px;
  border: 1px solid #4b5563;
  border-radius: 5px;
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  color: #e5e7eb;
}

.stop-dialog__buttons button:hover {
  background: var(--xd-line);
}

.stop-dialog__buttons button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.stop-dialog__buttons .stop-dialog__stop {
  border-color: transparent;
  background: #be123c;
  color: #fff;
}

.stop-dialog__buttons .stop-dialog__stop:hover {
  background: #9f1239;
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
