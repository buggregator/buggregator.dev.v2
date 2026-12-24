<script setup lang="ts">
import BrandPattern from '~/components/brand/BrandPattern.vue'
import FeatureHeroVideo from '~/components/features/FeatureHeroVideo.vue'
import HomeHead from '~/components/home/HomeHead.vue'
import type { FeatureId } from '~/data/features'
import { HOME_SCREENS, screenVideo } from '~/data/home-screens'

// The real interface, a tab for each kind of event: its video guide, or a shot
// until it has one. A video loads after a click; leaving its tab stops it.
const { t } = useI18n()

const screens = HOME_SCREENS.map(s => ({ ...s, video: screenVideo(s.id) }))
const active = ref<FeatureId>(screens[0]!.id)
const { setTabRef, tabindex, onKeydown } = useRovingTabs(screens.map(s => s.id), active)

const players = new Map<FeatureId, InstanceType<typeof FeatureHeroVideo>>()
const setPlayer = (id: FeatureId, el: unknown) => {
  if (el) players.set(id, el as InstanceType<typeof FeatureHeroVideo>)
  else players.delete(id)
}
watch(active, (_, before) => players.get(before)?.stop())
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
    <div v-for="s in screens" v-show="active === s.id" :id="`screen-${s.id}`" :key="s.id" role="tabpanel" :aria-labelledby="`screen-tab-${s.id}`">
      <FeatureHeroVideo v-if="s.video" :ref="el => setPlayer(s.id, el)" class="screens__video" :videos="[s.video]" lazy-poster is-repeated />
      <picture v-else class="screen">
        <source media="(max-width: 639px)" :srcset="`/features/${s.shot}-390.webp`" width="780" height="1560">
        <img :src="`/features/${s.shot}.webp`" width="1600" height="1000" loading="lazy" decoding="async" :alt="t('home.screens.alt', { name: s.label })">
      </picture>
    </div>
  </section>
</template>

<style scoped>
.screen {
  display: block;
}

.screen img {
  height: auto;
}

.screens__video {
  --video-margin: 0;
  --video-width: none;
}
</style>
