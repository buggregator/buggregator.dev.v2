<script setup lang="ts">
import BrandBug from '~/components/brand/BrandBug.vue'
import BrandPattern from '~/components/brand/BrandPattern.vue'
import CodeText from '~/components/ui/CodeText.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import AgentCommand from '~/components/home/hero-agents/AgentCommand.vue'
import HeroTour from '~/components/home/hero-agents/HeroTour.vue'
import { AGENT_SETUP_URL, HERO_WORDS, MCP_CLIENTS_URL, ORDER_QUESTION, ORDER_VERDICTS } from '~/data/home-hero-agents'

// A, «What the code really did»: a line of code, and under it the event it
// made. The orange mark is the bug nobody would have looked for.
defineProps<{ theme: 'dark' | 'light' }>()
const { t } = useI18n()
const words = HERO_WORDS.a
</script>

<template>
  <section class="hero hero-a" :data-theme="theme" aria-labelledby="hero-title">
    <BrandPattern :name="`hero-a-${theme}`" is-wide-only />
    <div class="hero-a__words">
      <h1 id="hero-title">{{ words.title }} <em>{{ words.sub }}</em></h1>
      <p class="lead">{{ words.lead }}</p>
      <AgentCommand />
      <div class="more">
        <HeroTour />
        <a :href="MCP_CLIENTS_URL" target="_blank" rel="noopener" class="link">Cursor and other agents</a>
        <a :href="AGENT_SETUP_URL" target="_blank" rel="noopener" class="link">Let your agent set it up</a>
      </div>
      <p class="trust">{{ t('hero.trustLine') }}</p>
    </div>
    <div class="hero-a__proof" data-theme="dark">
      <BrandBug class="hero-bug" />
      <p class="ask"><FeatureIcon name="terminal" /><span>{{ ORDER_QUESTION }}</span></p>
      <ol class="bare">
        <li v-for="v in ORDER_VERDICTS" :key="v.kind" :class="`is-${v.kind}`">
          <code class="wrote"><CodeText :code="v.code" lang="php" /></code>
          <div class="did">
            <FeatureIcon :name="v.icon" />
            <p><b>{{ v.name }}</b> {{ v.event }}<small><mark v-if="v.kind === 'mail'">{{ v.detail }}</mark><template v-else>{{ v.detail }}</template></small></p>
            <span class="tag" :class="v.tone">{{ v.verdict }}</span>
          </div>
        </li>
      </ol>
      <p class="by">What Claude Code found in Buggregator over MCP, in 10 seconds. A demo shop, a real answer.</p>
    </div>
  </section>
</template>
