<script setup lang="ts">
import BrandPattern from '~/components/brand/BrandPattern.vue'
import HomeHead from '~/components/home/HomeHead.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { HOME_VIDEO, VIDEOS, videoLength } from '~/data/feature-videos'

// The real interface: the tour video first, then six screens of the same
// payment. The tour opens in the dialog of the hero (HeroTourVideo).
defineEmits<{ tour: [] }>()

type ScreenId = 'tour' | 'error' | 'trace' | 'logs' | 'metrics' | 'mail' | 'llm'
const { t } = useI18n()

const screens: { id: ScreenId, label?: string }[] = [
  { id: 'tour' },
  { id: 'error', label: 'Errors' },
  { id: 'trace', label: 'Traces' },
  { id: 'logs', label: 'Logs' },
  { id: 'metrics', label: 'Metrics' },
  { id: 'mail', label: 'Email' },
  { id: 'llm', label: 'LLM calls' },
]
const active = ref<ScreenId>('tour')
const { setTabRef, tabindex, onKeydown } = useRovingTabs(screens.map(s => s.id), active)
const tourLength = videoLength(VIDEOS[HOME_VIDEO]!.seconds)
const file = (id: ScreenId, size = '') => `/features/home/${id === 'tour' ? 'request' : id}${size}.webp`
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
        {{ s.label ?? t('home.screens.tour') }}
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
        <img :src="file(s.id)" width="1600" height="1000" loading="lazy" decoding="async" :alt="s.label ? t('home.screens.alt', { name: s.label }) : ''">
      </picture>
      <button v-if="s.id === 'tour'" type="button" class="play" @click="$emit('tour')">
        <span class="shell"><FeatureIcon name="play" class="screen__play" /></span>
        <span class="name">{{ t('home.screens.play') }}<i>{{ tourLength }}</i></span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.screen img {
  height: auto;
}

.screen__play {
  --icon-size: 46px;
}
</style>
