<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import CodeWords from '~/components/ui/CodeWords.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { AGENT_PROMPT } from '~/data/home-hero'

// One sentence for the visitor's AI agent: it installs Buggregator itself (#15074).
const { t } = useI18n()
const { trackEvent } = useGtag()
const { copied, copy } = useClipboardCopy()

async function onCopy() {
  if (await copy(AGENT_PROMPT)) trackEvent('copy_agent_prompt', { cta_location: 'home_start' })
}
</script>

<template>
  <div id="agent" class="frame agent">
    <div>
      <h3>{{ t('home.agent.title') }}</h3>
      <p><CodeWords :text="t('home.agent.text')" /></p>
    </div>
    <div class="agent__prompt">
      <pre tabindex="0" :aria-label="t('home.agent.copy')"><CodeText :code="AGENT_PROMPT" lang="text" breaks-at-slash /></pre>
      <button type="button" class="btn" @click="onCopy">
        <FeatureIcon :name="copied ? 'check' : 'copy'" /><span aria-live="polite">{{ copied ? t('hero.cta.copied') : t('home.agent.copy') }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.agent {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 24px 48px;
  align-items: center;
  margin-top: 68px;
  padding: 32px;
  scroll-margin-top: 100px;
}

.agent h3 {
  font-size: 27px;
}

.agent p {
  margin-top: 12px;
  color: var(--text-2);
  text-wrap: pretty;
}

.agent__prompt {
  display: grid;
  gap: 14px;
  justify-items: start;
}

.agent__prompt pre {
  width: 100%;
  padding: 16px 18px;
  border-radius: 12px;
  background: var(--code-bg);
  box-shadow: inset 0 0 0 1px var(--line);
  font: 400 15px/1.6 var(--mono);
  font-variant-ligatures: none;
  color: var(--code-text);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

@container (max-width: 920px) {
  .agent {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 52px;
    padding: 22px 18px;
  }
}
</style>
