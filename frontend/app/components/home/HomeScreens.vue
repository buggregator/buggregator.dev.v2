<script setup lang="ts">
import BrandPattern from '~/components/brand/BrandPattern.vue'
import HomeHead from '~/components/home/HomeHead.vue'

// The real interface: six screens of the same payment. The tour video is on
// the first screen (HeroSection).
type ScreenId = 'error' | 'trace' | 'logs' | 'metrics' | 'mail' | 'llm'
const { t } = useI18n()

const screens: { id: ScreenId, label: string }[] = [
  { id: 'error', label: 'Errors' },
  { id: 'trace', label: 'Traces' },
  { id: 'logs', label: 'Logs' },
  { id: 'metrics', label: 'Metrics' },
  { id: 'mail', label: 'Email' },
  { id: 'llm', label: 'LLM calls' },
]
const active = ref<ScreenId>('error')
const { setTabRef, tabindex, onKeydown } = useRovingTabs(screens.map(s => s.id), active)
const file = (id: ScreenId, size = '') => `/features/home/${id}${size}.webp`
</script>

<template>
  <section id="screens" class="sec on-blue" aria-labelledby="home-screens-title">
    <BrandPattern name="home-screens" is-alive />
    <HomeHead id="home-screens-title" :title="t('home.screens.title')" :lead="t('home.screens.lead')" />
    <div class="tabs" role="tablist" :aria-label="t('home.screens.tabs')" @keydown="onKeydown">
      <button
        v-for="s in screens"
        :id="`screen-tab-${s.id}`"
        :key="s.id"
        :ref="el => setTabRef(s.id, el)"
        type="button"
        role="tab"
        class="hold"
        :aria-selected="active === s.id"
        :aria-controls="`screen-${s.id}`"
        :tabindex="tabindex(s.id)"
        @click="active = s.id"
      >
        {{ s.label }}
      </button>
    </div>
    <div
      v-for="s in screens"
      v-show="active === s.id"
      :id="`screen-${s.id}`"
      :key="s.id"
      class="screen"
      role="tabpanel"
      :aria-labelledby="`screen-tab-${s.id}`"
    >
      <picture>
        <source media="(max-width: 639px)" :srcset="file(s.id, '-390')" width="780" height="1560">
        <img :src="file(s.id)" width="1600" height="1000" loading="lazy" decoding="async" :alt="t('home.screens.alt', { name: s.label })">
      </picture>
    </div>
  </section>
</template>

<style scoped>
.screen img {
  height: auto;
}
</style>
