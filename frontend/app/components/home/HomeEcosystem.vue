<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import HomeHead from '~/components/home/HomeHead.vue'
import HomeLink from '~/components/home/HomeLink.vue'

const { t } = useI18n()
const { trackEvent } = useGtag()

const projects = [
  {
    id: 'trap',
    name: 'Trap',
    code: 'trap($user)->depth(2)->once();\n$response = tr($order);\n// composer require --dev buggregator/trap -W',
    links: [
      { id: 'trap_github', text: 'GitHub', href: 'https://github.com/buggregator/trap' },
      { id: 'trap_docs', text: t('home.ecosystem.docs'), href: 'https://docs.buggregator.dev/trap/what-is-trap.html' },
    ],
  },
  {
    id: 'plugin',
    name: 'PhpStorm plugin',
    code: 'src/Payment/PaymentClient.php:64\n// Settings → Plugins → “Buggregator”',
    links: [{ id: 'jetbrains_install', text: t('home.ecosystem.marketplace'), href: 'https://plugins.jetbrains.com/plugin/26344-buggregator' }],
  },
  {
    id: 'testo',
    name: 'Testo',
    isPartner: true,
    code: '#[Bench]\n// composer require --dev testo/testo',
    links: [
      { id: 'testo_site', text: t('home.ecosystem.site'), href: 'https://php-testo.github.io/' },
      { id: 'testo_github', text: 'GitHub', href: 'https://github.com/php-testo/testo' },
    ],
  },
]
</script>

<template>
  <section id="ecosystem" class="sec" aria-labelledby="home-ecosystem-title">
    <HomeHead id="home-ecosystem-title" :title="t('home.ecosystem.title')" />
    <div class="three">
      <div v-for="p in projects" :key="p.id">
        <div class="cmd"><CodeSample :code="p.code" lang="php" /></div>
        <h3>{{ p.name }}<span v-if="p.isPartner" class="tag">{{ t('home.ecosystem.partner') }}</span></h3>
        <p>{{ t(`home.ecosystem.${p.id}`) }}</p>
        <div class="links">
          <HomeLink v-for="l in p.links" :key="l.id" :href="l.href" @click="trackEvent('cta_click', { cta_location: 'ecosystem', cta_text: l.id })">{{ l.text }}</HomeLink>
        </div>
      </div>
    </div>
  </section>
</template>
