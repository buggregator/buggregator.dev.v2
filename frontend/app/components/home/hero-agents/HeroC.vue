<script setup lang="ts">
import BrandBug from '~/components/brand/BrandBug.vue'
import BrandPattern from '~/components/brand/BrandPattern.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import HeroCommand from '~/components/sections/HeroSection/HeroCommand.vue'
import HeroTour from '~/components/home/hero-agents/HeroTour.vue'
import { AGENT_PROMPT, AGENT_SETUP_URL, ASKED, HERO_WORDS } from '~/data/home-hero-agents'

// C, «Ask»: the agent sets Buggregator up itself, so its prompt comes first and
// the command second; under them three questions with real answers.
const { t } = useI18n()
const { trackEvent } = useGtag()
const { copied, copy } = useClipboardCopy()
const words = HERO_WORDS.c
const pieces = (text: string) => text.split('`').map((part, i) => ({ part, isCode: i % 2 === 1 }))
async function onCopy() {
  if (await copy(AGENT_PROMPT)) trackEvent('copy_agent_prompt', { cta_location: 'hero' })
}
</script>

<template>
  <section class="hero hero-c on-blue" aria-labelledby="hero-title">
    <BrandPattern name="hero-c" is-wide-only />
    <div class="hero-c__top">
      <div class="hero-c__words">
        <h1 id="hero-title">{{ words.title }} <em>{{ words.sub }}</em></h1>
        <p class="lead">{{ words.lead }}</p>
        <div class="more">
          <HeroTour />
          <a href="#how-it-works" class="link">{{ t('hero.install.otherWays') }}</a>
        </div>
        <p class="trust">{{ t('hero.trustLine') }}</p>
      </div>
      <div class="hero-c__start">
        <div class="hero-c__prompt">
          <h2>Let your agent set it up</h2>
          <p>{{ AGENT_PROMPT }}</p>
          <div>
            <button type="button" class="btn" @click="onCopy()"><FeatureIcon :name="copied ? 'check' : 'copy'" />{{ copied ? 'Copied!' : 'Copy the prompt' }}</button>
            <a :href="AGENT_SETUP_URL" target="_blank" rel="noopener" class="link">What it will do</a>
          </div>
        </div>
        <h2>Or run it yourself</h2>
        <HeroCommand />
      </div>
    </div>
    <p class="hero-c__by">Real answers of Claude Code, from a demo shop</p>
    <ul class="bare hero-c__asked" data-theme="dark">
      <li v-for="a in ASKED" :key="a.name">
        <BrandBug v-if="a.name === 'Error'" class="hero-bug" />
        <h3><FeatureIcon :name="a.icon" />{{ a.name }}</h3>
        <p class="ask"><span aria-hidden="true">&gt;</span><span>{{ a.question }}</span></p>
        <p class="answer"><template v-for="(p, i) in pieces(a.answer)" :key="i"><code v-if="p.isCode">{{ p.part }}</code><template v-else>{{ p.part }}</template></template></p>
      </li>
    </ul>
  </section>
</template>
