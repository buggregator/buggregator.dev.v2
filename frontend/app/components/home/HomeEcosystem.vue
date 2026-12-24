<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'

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
  <FeatureSection id="ecosystem" tone="mid" :title="t('home.ecosystem.title')">
    <ul class="home-ecosystem">
      <li v-for="p in projects" :key="p.id">
        <h3>{{ p.name }}<em v-if="p.isPartner">{{ t('home.ecosystem.partner') }}</em></h3>
        <div>
          <p>{{ t(`home.ecosystem.${p.id}`) }}</p>
          <p class="home-links">
            <a
              v-for="l in p.links"
              :key="l.id"
              :href="l.href"
              target="_blank"
              rel="noopener"
              class="home-link"
              @click="trackEvent('cta_click', { cta_location: 'ecosystem', cta_text: l.id })"
            >{{ l.text }}</a>
          </p>
        </div>
        <div class="home-code"><CodeSample :code="p.code" lang="php" /></div>
      </li>
    </ul>
  </FeatureSection>
</template>

<style scoped>
.home-ecosystem {
  margin: 0;
  padding: 0;
  list-style: none;
}

.home-ecosystem li {
  display: grid;
  grid-template-columns: 170px minmax(0, 1fr) minmax(0, 1.1fr);
  gap: 32px;
  align-items: center;
  padding: 24px 0;
  border-top: 1px solid var(--border-default);
  line-height: 1.6;
  color: var(--text-on-dark-secondary);
}

.home-ecosystem h3 {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
}

.home-ecosystem h3 em {
  display: block;
  font-size: 13px;
  font-style: normal;
  font-weight: 400;
  color: var(--text-on-dark-secondary);
}

.home-ecosystem .home-links {
  margin-top: 4px;
}

@media (max-width: 1199px) {
  .home-ecosystem li {
    grid-template-columns: 130px minmax(0, 1fr) minmax(0, 1fr);
    gap: 22px;
  }
}

@media (max-width: 767px) {
  .home-ecosystem li {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
}
</style>
