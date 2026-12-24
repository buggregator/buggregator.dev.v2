<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// Copy of a code box.
const props = defineProps<{ text: string }>()
const { t } = useI18n()
const { copied, copy } = useClipboardCopy()
</script>

<template>
  <button type="button" class="copy" :class="{ 'is-done': copied }" @click="copy(props.text)">
    <FeatureIcon :name="copied ? 'check' : 'copy'" />
    <span aria-live="polite">{{ copied ? t('hero.cta.copied') : t('footer.copy') }}</span>
  </button>
</template>
