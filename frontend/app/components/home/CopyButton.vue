<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// Copy of a code box. On a phone it keeps the icon only.
const props = defineProps<{ text: string }>()
const { t } = useI18n()
const { copied, copy } = useClipboardCopy()
</script>

<template>
  <button type="button" class="copy-button" :class="{ 'is-done': copied }" @click="copy(props.text)">
    <FeatureIcon :name="copied ? 'check' : 'copy'" />
    <span aria-live="polite">{{ copied ? t('hero.cta.copied') : t('hero.cta.copy') }}</span>
  </button>
</template>

<style scoped>
.copy-button {
  --icon-size: 13px;

  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 10px;
  border: 1px solid var(--code-border);
  border-radius: 6px;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--code-comment);
}

.copy-button:hover {
  color: #fff;
  background: var(--bg-elevated);
}

.copy-button.is-done {
  color: var(--ok);
  background: rgba(34, 197, 94, 0.12);
}

@media (max-width: 767px) {
  .copy-button {
    position: relative;
    min-width: 44px;
    min-height: 44px;
  }

  .copy-button > span:last-child {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }
}
</style>
