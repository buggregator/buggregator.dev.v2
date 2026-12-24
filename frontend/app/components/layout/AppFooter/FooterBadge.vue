<script setup lang="ts">
// SeguriScan badge (#9012). The picture is our copy of
// https://intruforce.com/badge/seguriscan-en-dark.svg without its box: it stands
// in the box of the footer's outlined buttons, on the ground of the footer.
const { t } = useI18n()
</script>

<template>
  <a
    href="https://intruforce.com/seguriscan?utm_source=buggregator.dev&utm_medium=badge&utm_campaign=seguriscan_badge&utm_content=v2"
    target="_blank"
    rel="nofollow noopener"
    class="ft-badge"
  >
    <img src="/brand/seguriscan.svg" width="187" height="30" alt="External exposure monitored by SeguriScan" loading="lazy">
    <span class="sr-only">({{ t('footer.newTab') }})</span>
  </a>
</template>

<style scoped>
.ft-badge {
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 0 12px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 8px;
  transition: background-color 150ms ease;
}

.ft-badge:hover {
  background: theme('colors.landing-elevated');
}

.ft-badge:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.ft-badge img {
  display: block;
  width: 187px;
  height: 30px;
}

/* Touch: phones and tablets. */
@media (max-width: 1279px) {
  .ft-badge {
    height: 44px;
  }
}
</style>
