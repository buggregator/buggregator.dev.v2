<script setup lang="ts">
import EnMarker from '~/components/ui/EnMarker.vue'

// One footer link: a page of this site (`to`) or another site (`href`, new
// tab, «↗»). `enOnly`: the page has no ru/es version, «EN» on those sites.
defineProps<{
  label: string
  to?: string
  href?: string
  isNew?: boolean
  enOnly?: boolean
}>()

const { t } = useI18n()
</script>

<template>
  <li>
    <a v-if="href" :href="href" target="_blank" rel="noopener" class="ft-link">
      <span class="ft-link__text">{{ label }}</span>
      <span class="ft-link__ext" aria-hidden="true">↗</span>
      <span class="sr-only">({{ t('footer.newTab') }})</span>
    </a>
    <NuxtLink v-else :to="to" class="ft-link">
      <span class="ft-link__text">{{ label }}</span>
      <span v-if="isNew" class="site-tag site-tag--link">{{ t('featureMenu.new') }}</span>
      <EnMarker v-if="enOnly" />
    </NuxtLink>
  </li>
</template>

<style scoped>
.ft-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 30px;
  border-radius: 4px;
  font-family: "DM Sans", sans-serif;
  font-size: 15.5px;
  color: theme('colors.on-dark.secondary');
  text-decoration: none;
  transition: color 150ms ease;
}

.ft-link:hover {
  color: theme('colors.accent.DEFAULT');
}

.ft-link:hover .ft-link__text {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.ft-link:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
  color: theme('colors.on-dark.primary');
}

.ft-link__ext {
  font-size: 11px;
  opacity: 0.7;
}


@media (max-width: 639px) {
  .ft-link {
    min-height: 44px;
    font-size: 0.9375rem;
  }
}
</style>
