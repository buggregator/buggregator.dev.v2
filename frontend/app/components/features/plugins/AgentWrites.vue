<script setup lang="ts">
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import CodeSample from '~/components/features/page/CodeSample.vue'
import LitCode from '~/components/features/inspector/LitCode.vue'
import PluginCard from '~/components/features/plugins/PluginCard.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import { AGENT_SENTENCE, AGENT_STEPS, AGENT_WORDS, PIPELINE_CARD, PIPELINE_JSON, PLUGIN_SOURCES, type AgentStepId } from '~/data/plugins-demo'

// The way of an agent from a caught request to a card. A step shows what the
// agent has in its hands at that moment.
const step = ref<AgentStepId>('catch')
const { setTabRef, tabindex, onKeydown } = useRovingTabs(AGENT_STEPS.map(s => s.id), step, { vertical: true })
const uid = useId()

const linesOf = (text: string) => text.trimEnd().split('\n').map(line => ({ text: line }))
const REQUEST = linesOf(`POST /webhooks/gitlab\nX-Gitlab-Event: Pipeline Hook\n\n${PIPELINE_JSON}`)
const SOURCE = linesOf(PLUGIN_SOURCES.gitlab)
</script>

<template>
  <div class="agent">
    <div class="agent__steps" role="tablist" aria-orientation="vertical" aria-label="What the agent does" @keydown="onKeydown">
      <button
        v-for="(s, i) in AGENT_STEPS"
        :id="`${uid}-tab-${s.id}`"
        :key="s.id"
        :ref="el => setTabRef(s.id, el)"
        type="button"
        role="tab"
        class="agent__step"
        :aria-selected="step === s.id"
        :aria-controls="`${uid}-panel`"
        :tabindex="tabindex(s.id)"
        @click="step = s.id"
      >
        <span class="agent__number">{{ i + 1 }}</span>
        <span><b>{{ s.title }}</b>{{ s.text }}</span>
      </button>
    </div>
    <div :id="`${uid}-panel`" class="agent__panel" role="tabpanel" :aria-labelledby="`${uid}-tab-${step}`" data-theme="dark">
      <LitCode v-if="step === 'catch'" :lines="REQUEST" lang="json" label="The caught request" />
      <template v-else-if="step === 'make'">
        <CodeSample :code="AGENT_SENTENCE" lang="text" is-wrapped class="agent__sentence" />
        <LitCode :lines="SOURCE" lang="lua" label="The plugin gitlab.lua" />
      </template>
      <PluginCard v-else :card="PIPELINE_CARD" class="agent__card" />
    </div>
    <div class="agent__words">
      <CodeTabs :tabs="AGENT_WORDS" label="What to give your agent" is-wrapped />
      <SiteLink href="https://docs.buggregator.dev/plugins/for-agents.html">Instructions for AI agents</SiteLink>
    </div>
  </div>
</template>

<style scoped>
.agent {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 24px;
  align-items: start;
}

.agent__words {
  display: grid;
  grid-column: 1 / -1;
  gap: 12px;
  justify-items: start;
  min-width: 0;
}

.agent__words > .code-tabs {
  width: 100%;
}

.agent__steps {
  display: grid;
  gap: 4px;
}

.agent__step {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 12px;
  padding: 12px 14px;
  border-radius: 0 10px 10px 0;
  font-size: 15px;
  line-height: 1.5;
  text-align: left;
  color: var(--text-2);
}

.agent__step b {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  align-items: baseline;
  font-size: 17px;
  font-weight: 600;
  color: var(--text);
}

.agent__step:hover {
  background: var(--surface);
}

.agent__step[aria-selected="true"] {
  background: var(--surface-2);
  box-shadow: inset 3px 0 0 var(--link);
}

.agent__step:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
}

.agent__number {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 4px 4px 12px 12px;
  background: var(--info-bg);
  font-size: 14px;
  font-weight: 600;
  color: var(--info);
}

.agent__panel {
  min-width: 0;
  min-height: 460px;
  overflow: hidden;
  border-radius: 14px;
  background: var(--code-bg);
  box-shadow: 0 0 0 1px var(--line), var(--shadow-window);
}

.agent__panel :deep(.lit-code) {
  background: none;
}

.agent__sentence {
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}

.agent__card {
  padding: 18px;
}

@media (max-width: 999px) {
  .agent {
    grid-template-columns: minmax(0, 1fr);
  }

  .agent__panel {
    min-height: 0;
  }
}

@media (max-width: 767px) {
  .agent__card {
    padding: 12px;
  }
}
</style>
