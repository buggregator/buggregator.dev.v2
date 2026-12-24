<script setup lang="ts">
import drupalLogo from '~/assets/img/drupal.svg'
import laravelLogo from '~/assets/img/laravel.svg'
import spiralLogo from '~/assets/img/spiral.svg'
import symfonyLogo from '~/assets/img/symfony.svg'
import wordpressLogo from '~/assets/img/wordpress.svg'
import yii3Logo from '~/assets/img/yii3.svg'
import CopyButton from '~/components/home/CopyButton.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import HeroCommand from '~/components/sections/HeroSection/HeroCommand.vue'
import { PORTS, portPieces, portsOf, STACKS } from '~/data/home-start'

// Three steps: the command, the snippet of the visitor's stack, the browser.
// The ports in the snippet light up in the list of the third step.
const { t } = useI18n()

const LOGOS = [
  { name: 'Laravel', src: laravelLogo },
  { name: 'Symfony', src: symfonyLogo },
  { name: 'Spiral', src: spiralLogo },
  { name: 'WordPress', src: wordpressLogo },
  { name: 'Yii3', src: yii3Logo },
  { name: 'Drupal', src: drupalLogo },
]
const LINKS = [
  { text: 'home.start.guide', href: 'https://docs.buggregator.dev/getting-started.html' },
  { text: 'home.start.downloads', href: BINARY_RELEASES_URL },
  { text: 'home.start.agent', href: 'https://docs.buggregator.dev/agent-setup.html' },
]

const stack = ref(STACKS[0]!)
const pieces = computed(() => portPieces(stack.value.code))
const lit = computed(() => portsOf(stack.value.code))
</script>

<template>
  <FeatureSection id="how-it-works" tone="deep" :title="t('home.start.title')" :lead="t('home.start.lead')">
    <ol class="home-start">
      <li class="home-start__run">
        <h3><b>1</b>{{ t('home.start.run') }}</h3>
        <HeroCommand cta-location="home_start" has-compose />
        <p class="home-note">{{ t('home.start.file') }}</p>
        <p class="home-links">
          <a v-for="l in LINKS" :key="l.href" :href="l.href" target="_blank" rel="noopener" class="home-link">{{ t(l.text) }}</a>
        </p>
      </li>

      <li id="stack" class="home-start__stack">
        <h3><b>2</b>{{ t('home.start.pick') }}</h3>
        <div class="home-chips" role="group" :aria-label="t('home.start.stack')">
          <button v-for="s in STACKS" :key="s.id" type="button" :aria-pressed="stack.id === s.id" @click="stack = s">{{ s.label }}</button>
        </div>
        <div class="home-code">
          <div class="home-code__bar">{{ stack.file }}<CopyButton :text="stack.code" /></div>
          <pre class="home-pre" tabindex="0" :aria-label="`${stack.label}, ${stack.file}`"><component :is="p.isPort ? 'mark' : 'span'" v-for="(p, i) in pieces" :key="i">{{ p.text }}</component></pre>
        </div>
        <p class="home-note">
          <i18n-t keypath="languages.docker" scope="global">
            <template #host><code>127.0.0.1</code></template>
            <template #example><code>http://sentry@buggregator:8000/1</code></template>
          </i18n-t>
        </p>
        <div class="home-start__logos">
          <img v-for="l in LOGOS" :key="l.name" :src="l.src" :alt="l.name" loading="lazy">
        </div>
        <p class="home-note">{{ t('home.start.also') }}</p>
      </li>

      <li>
        <h3><b>3</b>{{ t('home.start.open') }}</h3>
        <p class="home-note">{{ t('home.start.ports') }}</p>
        <div class="home-start__ports">
          <p>http://127.0.0.1:<b>8000</b></p>
          <ul>
            <li v-for="port in PORTS" :key="port" :class="{ 'is-lit': lit.has(port) }"><b>{{ port }}</b>{{ t(`home.start.port.p${port}`) }}</li>
          </ul>
        </div>
      </li>
    </ol>
  </FeatureSection>
</template>

<style scoped>
.home-start {
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  gap: 40px 56px;
  margin: 8px 0 0;
  padding: 0;
  list-style: none;
}

.home-start__run {
  grid-column: 1 / 3;
}

.home-start__stack {
  scroll-margin-top: 88px;
}

.home-start h3 {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  font-size: 20px;
  font-weight: 700;
}

.home-start h3 b {
  display: grid;
  flex: none;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 1px solid var(--home-line);
  border-radius: 8px;
  font-family: var(--font-mono);
  font-size: 15px;
  font-weight: 500;
  color: var(--accent-blue);
}

.home-start .home-code {
  margin-top: 14px;
}

.home-start .home-pre {
  min-height: 148px;
}

.home-start mark {
  padding: 1px 2px;
  border-radius: 3px;
  color: #fff;
  background: rgba(96, 165, 250, 0.2);
}

.home-note code {
  font-family: var(--font-mono);
  color: var(--home-text);
  overflow-wrap: anywhere;
}

.home-start__logos {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 28px;
  align-items: center;
  margin-top: 20px;
}

.home-start__logos img {
  width: auto;
  height: 24px;
  filter: grayscale(1) brightness(0) invert(0.78);
}

.home-start__ports {
  overflow: hidden;
  margin-top: 16px;
  border: 1px solid var(--border-default);
  border-radius: 12px;
  background: var(--bg-surface);
}

.home-start__ports > p {
  padding: 13px 16px;
  border-bottom: 1px solid var(--border-default);
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--home-text);
  background: var(--bg-deepest);
}

.home-start__ports > p b {
  font-weight: 500;
  color: #fff;
}

.home-start__ports ul {
  margin: 0;
  padding: 6px 0;
  list-style: none;
}

.home-start__ports li {
  display: grid;
  grid-template-columns: 62px 1fr;
  gap: 10px;
  padding: 8px 16px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-on-dark-secondary);
  transition: background-color 0.2s;
}

.home-start__ports li b {
  font-family: var(--font-mono);
  font-weight: 500;
}

.home-start__ports .is-lit {
  color: #fff;
  background: var(--accent-blue-subtle);
}

.home-start__ports .is-lit b {
  color: var(--accent-blue);
}

@media (max-width: 1023px) {
  .home-start {
    grid-template-columns: minmax(0, 1fr);
  }

  .home-start__run {
    grid-column: auto;
  }
}
</style>
