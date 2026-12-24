<script setup lang="ts">
import SiteLink from '~/components/ui/SiteLink.vue'

// «Runs on Windows, macOS and Linux» and the link to the page of the docs that
// walks an AI assistant through the setup.
const { t } = useI18n()
const { trackEvent } = useGtag()
const AGENT_SETUP_URL = 'https://docs.buggregator.dev/agent-setup.html'
</script>

<template>
  <div class="install-note">
    <p>{{ t('install.platforms') }}</p>
    <SiteLink :href="AGENT_SETUP_URL" @click="trackEvent('cta_click', { cta_location: 'install_note', cta_text: 'agent_setup' })">{{ t('install.agent') }}</SiteLink>
  </div>
</template>

<style scoped>
.install-note {
  margin-top: 16px;
  font-size: 16px;
  line-height: 1.5;
  color: var(--text-2);
}
</style>
