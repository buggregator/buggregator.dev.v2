<script setup lang="ts">
import drupalLogo from '~/assets/img/drupal.svg'
import laravelLogo from '~/assets/img/laravel.svg'
import spiralLogo from '~/assets/img/spiral.svg'
import symfonyLogo from '~/assets/img/symfony.svg'
import wordpressLogo from '~/assets/img/wordpress.svg'
import yii3Logo from '~/assets/img/yii3.svg'
import CopyButton from '~/components/home/CopyButton.vue'
import HomeHead from '~/components/home/HomeHead.vue'
import HomeLink from '~/components/home/HomeLink.vue'
import HomeWindow from '~/components/home/HomeWindow.vue'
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
const rows = computed(() => stack.value.code.split('\n').map(portPieces))
const lit = computed(() => portsOf(stack.value.code))
</script>

<template>
  <section id="how-it-works" class="sec soft" aria-labelledby="home-start-title">
    <HomeHead id="home-start-title" :title="t('home.start.title')" :lead="t('home.start.lead')" drawing="connect" />
    <ol class="steps">
      <li>
        <h3 class="step"><span class="num">1</span>{{ t('home.start.run') }}</h3>
        <HeroCommand cta-location="home_start" has-compose />
        <p class="small-note">{{ t('home.start.file') }}</p>
        <div class="links"><HomeLink v-for="l in LINKS" :key="l.href" :href="l.href">{{ t(l.text) }}</HomeLink></div>
      </li>
      <li id="stack" class="start__stack">
        <h3 class="step"><span class="num">2</span>{{ t('home.start.pick') }}</h3>
        <div class="chips" role="group" :aria-label="t('home.start.stack')">
          <button v-for="s in STACKS" :key="s.id" type="button" :aria-pressed="stack.id === s.id" @click="stack = s">{{ s.label }}</button>
        </div>
        <div class="cmd">
          <div class="bar"><span class="file">{{ stack.file }}</span><CopyButton :text="stack.code" /></div>
          <pre class="rows start__code" tabindex="0" :aria-label="`${stack.label}, ${stack.file}`"><span v-for="(row, i) in rows" :key="i"><template v-if="!row.length">{{ ' ' }}</template><component :is="p.isPort ? 'mark' : 'span'" v-for="(p, j) in row" :key="j">{{ p.text }}</component></span></pre>
        </div>
        <p class="small-note">
          <i18n-t keypath="languages.docker" scope="global">
            <template #host><code>127.0.0.1</code></template>
            <template #example><code class="start__address">http://sentry@buggregator:8000/1</code></template>
          </i18n-t>
        </p>
      </li>
      <li>
        <h3 class="step"><span class="num">3</span>{{ t('home.start.open') }}</h3>
        <p class="small-note start__ports">{{ t('home.start.ports') }}</p>
        <HomeWindow address="http://127.0.0.1:8000">
          <ul class="ports">
            <li v-for="port in PORTS" :key="port" :class="{ lit: lit.has(port) }"><b>{{ port }}</b><span>{{ t(`home.start.port.p${port}`) }}</span></li>
          </ul>
        </HomeWindow>
      </li>
    </ol>
    <div class="stacks start__logos">
      <img v-for="l in LOGOS" :key="l.name" :src="l.src" :alt="l.name" loading="lazy">
      <p class="small-note">{{ t('home.start.also') }}</p>
    </div>
  </section>
</template>

<style scoped>
.start__stack {
  scroll-margin-top: 100px;
}

/* As tall as most snippets, so the page moves little between two stacks. */
.start__code {
  min-height: 156px;
}

/* A long address may break on a phone. */
.start__address {
  white-space: normal !important;
  overflow-wrap: anywhere;
}

.steps .start__ports {
  margin: 0 0 16px;
}

.start__logos {
  margin-top: 60px;
}
</style>
