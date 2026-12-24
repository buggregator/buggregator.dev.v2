<script setup lang="ts">
// SeguriScan badge (#9012). The picture is our copy of
// https://intruforce.com/badge/seguriscan-en-dark.svg without its box: the
// ground of the footer shows through (#12368).
const { t } = useI18n()
</script>

<template>
  <a
    href="https://intruforce.com/seguriscan?utm_source=buggregator.dev&utm_medium=badge&utm_campaign=seguriscan_badge&utm_content=v2"
    target="_blank"
    rel="nofollow noopener"
    class="ft-badge"
  >
    <img src="/brand/seguriscan.svg" width="224" height="36" alt="External exposure monitored by SeguriScan" loading="lazy">
    <span class="sr-only">({{ t('footer.newTab') }})</span>
  </a>
</template>

<style scoped>
/* 44 px to hit, 36 px to see. */
.ft-badge {
  display: inline-flex;
  align-items: center;
  height: 44px;
  margin: -4px 0;
  border-radius: 8px;
  opacity: 0.9;
  transition: opacity 150ms ease;
}

.ft-badge:hover,
.ft-badge:focus-visible {
  opacity: 1;
}

.ft-badge:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 4px;
}

.ft-badge img {
  display: block;
  width: 224px;
  height: 36px;
}
</style>
