<script setup lang="ts">
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import HomeWindow from '~/components/home/HomeWindow.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { SiteIconName } from '~/data/feature-icons'
import { HOME_VIDEO, VIDEOS, videoLength } from '~/data/feature-videos'

// The real interface: the tour video first, then six screens of the same
// payment. The tour opens in the dialog of the hero (HeroTourVideo).
defineEmits<{ tour: [] }>()

type ScreenId = 'tour' | 'error' | 'trace' | 'logs' | 'metrics' | 'mail' | 'llm'
const { t } = useI18n()

const screens: { id: ScreenId, label?: string, icon: SiteIconName }[] = [
  { id: 'tour', icon: 'play' },
  { id: 'error', label: 'Errors', icon: 'sentry' },
  { id: 'trace', label: 'Traces', icon: 'trace' },
  { id: 'logs', label: 'Logs', icon: 'logs' },
  { id: 'metrics', label: 'Metrics', icon: 'metrics' },
  { id: 'mail', label: 'Email', icon: 'smtp' },
  { id: 'llm', label: 'LLM calls', icon: 'llm' },
]
const active = ref<ScreenId>('tour')
const { setTabRef, tabindex, onKeydown } = useRovingTabs(screens.map(s => s.id), active)
const tourLength = videoLength(VIDEOS[HOME_VIDEO]!.seconds)
const file = (id: ScreenId, size = '') => `/features/home/${id === 'tour' ? 'request' : id}${size}.webp`
</script>

<template>
  <FeatureSection id="screens" tone="deep" :title="t('home.screens.title')" :lead="t('home.screens.lead')">
    <div class="home-screens__tabs" role="tablist" :aria-label="t('home.screens.tabs')" @keydown="onKeydown">
      <button
        v-for="s in screens"
        :id="`screen-tab-${s.id}`"
        :key="s.id"
        :ref="el => setTabRef(s.id, el)"
        type="button"
        role="tab"
        :aria-selected="active === s.id"
        :aria-controls="`screen-${s.id}`"
        :tabindex="tabindex(s.id)"
        @click="active = s.id"
      >
        <FeatureIcon :name="s.icon" />{{ s.label ?? t('home.screens.tour') }}
      </button>
    </div>
    <HomeWindow address="127.0.0.1:8000" class="home-screens__window">
      <div
        v-for="s in screens"
        v-show="active === s.id"
        :id="`screen-${s.id}`"
        :key="s.id"
        class="home-screens__panel"
        role="tabpanel"
        :aria-labelledby="`screen-tab-${s.id}`"
      >
        <component :is="s.id === 'tour' ? 'button' : 'div'" :type="s.id === 'tour' ? 'button' : undefined" :class="{ 'home-screens__video': s.id === 'tour' }" @click="s.id === 'tour' && $emit('tour')">
          <picture>
            <source media="(max-width: 639px)" :srcset="file(s.id, '-390')" width="780" height="1560">
            <img :src="file(s.id)" width="1600" height="1000" loading="lazy" decoding="async" :alt="s.label ? t('home.screens.alt', { name: s.label }) : ''">
          </picture>
          <template v-if="s.id === 'tour'">
            <span class="home-screens__play"><FeatureIcon name="play" /></span>
            <span class="home-screens__caption">{{ t('home.screens.play') }}<em>{{ tourLength }}</em></span>
          </template>
        </component>
      </div>
    </HomeWindow>
  </FeatureSection>
</template>

<style scoped>
.home-screens__tabs {
  --icon-size: 18px;

  display: flex;
  gap: 4px;
  margin: -4px 0 16px;
  overflow-x: auto;
  scrollbar-width: none;
}

.home-screens__tabs button {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-on-dark-secondary);
}

.home-screens__tabs button:hover {
  color: #fff;
  background: var(--bg-surface);
}

.home-screens__tabs button[aria-selected="true"] {
  border-color: var(--accent-blue);
  color: #fff;
  background: var(--accent-blue-subtle);
}

.home-screens__tabs button:focus-visible {
  outline-offset: -3px;
}

.home-screens__window {
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
}

.home-screens__panel {
  aspect-ratio: 16 / 10;
}

.home-screens__panel img {
  display: block;
  width: 100%;
  height: auto;
}

.home-screens__video {
  position: relative;
  display: block;
  width: 100%;
  background: #000;
}

.home-screens__video img {
  opacity: 0.42;
  transition: opacity 0.2s;
}

.home-screens__video:hover img {
  opacity: 0.55;
}

.home-screens__video:focus-visible {
  outline-offset: -3px;
}

.home-screens__play {
  --icon-size: 38px;

  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  margin: auto;
  border-radius: 50%;
  background: var(--accent-blue-strong);
}

.home-screens__video:hover .home-screens__play {
  background: var(--accent-blue-strong-hover);
}

.home-screens__play :deep(svg[fill="none"]) {
  fill: #fff;
}

.home-screens__caption {
  position: absolute;
  bottom: 24px;
  left: 28px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  font-size: 20px;
  font-weight: 600;
}

.home-screens__caption em {
  font-family: var(--font-mono);
  font-size: 13px;
  font-style: normal;
  font-weight: 500;
  color: var(--home-text);
}

@media (max-width: 767px) {
  .home-screens__tabs {
    margin: -8px -16px 12px;
    padding: 0 16px;
  }

  .home-screens__caption {
    right: 18px;
    bottom: 20px;
    left: 18px;
    font-size: 17px;
  }
}

@media (max-width: 639px) {
  .home-screens__panel {
    aspect-ratio: 1 / 2;
  }
}
</style>
