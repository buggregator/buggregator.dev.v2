<script setup lang="ts">
import BrandPattern from '~/components/brand/BrandPattern.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import AgentCommand from '~/components/home/hero-agents/AgentCommand.vue'
import HeroTour from '~/components/home/hero-agents/HeroTour.vue'
import { AGENT_SETUP_URL, HERO_WORDS, MCP_CLIENTS_URL, ORDER_QUESTION } from '~/data/home-hero-agents'

// B, «One window, two readers»: the first screen of today, its command with a
// switch for the agent, and the agent's answer beside the window it read.
defineProps<{ theme: 'dark' | 'light' }>()
const { t } = useI18n()
const words = HERO_WORDS.b
</script>

<template>
  <section class="hero v-echo hero-b" :data-theme="theme" aria-labelledby="hero-title">
    <BrandPattern :name="theme === 'light' ? 'home-hero-light' : 'home-hero'" is-eager />
    <div class="v-echo__words">
      <h1 id="hero-title">{{ words.title }} <em>{{ words.sub }}</em></h1>
      <p class="lead">{{ words.lead }}</p>
      <AgentCommand has-switch />
      <div class="more">
        <a href="#how-it-works" class="link">{{ t('hero.install.otherWays') }}</a>
        <a :href="AGENT_SETUP_URL" target="_blank" rel="noopener" class="link">Let your agent set it up</a>
        <a :href="MCP_CLIENTS_URL" target="_blank" rel="noopener" class="link">Cursor and other agents</a>
      </div>
      <p class="trust">{{ t('hero.trustLine') }}</p>
    </div>
    <div class="hero-b__window">
      <HeroTour is-window />
      <div class="hero-b__agent" data-theme="dark">
        <p class="ask"><FeatureIcon name="terminal" /><span>{{ ORDER_QUESTION }}</span></p>
        <ul class="bare">
          <li><FeatureIcon name="smtp" /><span><b>Mail: sent, but broken.</b> It says <code>Hi {{ '\{\{ name \}\}' }},</code></span></li>
          <li><FeatureIcon name="sms" /><span><b>SMS: worked.</b> Correct number and total</span></li>
          <li><FeatureIcon name="sentry" /><span><b>Invoice: failed.</b> <code>src/Invoices.php:14</code></span></li>
        </ul>
      </div>
    </div>
  </section>
</template>
