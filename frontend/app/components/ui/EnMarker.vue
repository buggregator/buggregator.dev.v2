<script setup lang="ts">
// Feature pages exist only in English: in the ru/es site a link to one
// carries a small «EN» so the language switch is not a surprise.
const { t, locale } = useI18n()
</script>

<template>
  <span v-if="locale !== 'en'" class="site-tag" :title="t('featureMenu.enMarkerLabel')">
    <span aria-hidden="true">{{ t('featureMenu.enMarker') }}</span>
    <span class="sr-only">{{ t('featureMenu.enMarkerLabel') }}</span>
  </span>
</template>
