<script setup lang="ts">
// Who builds Buggregator: the block of harnsy in its own brand (harnsy.css).
// Its words (home.harnsy) are agreed with harnsy in each language: no edits.
const { t, locale } = useI18n()
const { trackEvent } = useGtag()
const prefix = computed(() => (locale.value === 'en' ? '' : locale.value))
const url = computed(() => `https://harnsy.dev/${prefix.value}?utm_source=buggregator&utm_medium=site&utm_campaign=built-with-harnsy&utm_content=home-block`)
const track = (text: string) => trackEvent('cta_click', { cta_location: 'harnsy', cta_text: text })
const POINTS = [{ name: 'tools', text: 'plan' }, { name: 'local' }, { name: 'setup' }, { name: 'free' }]

// The ways on the map are drawn once, when the block comes on the screen. Until
// it is near, the map is a picture; without the script it stays one.
const PHONE = '(max-width: 760px)'
// The word «you» is in the map.
const mapFile = (isPhone: boolean) => `/brand/harnsy/map${isPhone ? '-phone' : ''}${prefix.value && `-${prefix.value}`}.svg`
const block = ref<HTMLElement | null>(null)
const map = ref('')
const isDrawn = ref(false)
useSeenOnce(block, async () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  map.value = await $fetch<string>(mapFile(window.matchMedia(PHONE).matches), { responseType: 'text' })
}, { rootMargin: '500px' })
useSeenOnce(block, () => { isDrawn.value = true }, { threshold: 0.35 })
</script>

<template>
  <section id="harnsy" ref="block" class="hy" :class="map && (isDrawn ? 'is-drawn' : 'is-waiting')" :lang="locale" aria-labelledby="hy-title">
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div v-if="map" class="hy-map" aria-hidden="true" v-html="map" />
    <picture v-else class="hy-map">
      <source :media="PHONE" :srcset="mapFile(true)">
      <img :src="mapFile(false)" alt="" loading="lazy">
    </picture>
    <div class="hy-in">
      <a class="hy-logo" :href="url" target="_blank" rel="noopener" @click="track('harnsy_badge')"><img src="/brand/harnsy/logo.svg" alt="harnsy" width="149" height="40" loading="lazy"></a>
      <h2 id="hy-title">{{ t('home.harnsy.titleStart') }} <em>{{ t('home.harnsy.titleEnd') }}</em></h2>
      <p class="hy-lead">{{ t('home.harnsy.lead') }}</p>
      <div class="hy-go">
        <a class="hy-btn" :href="url" target="_blank" rel="noopener" @click="track('harnsy_site')">{{ t('home.harnsy.cta') }}</a>
        <p>{{ t('home.harnsy.tie') }}</p>
      </div>
    </div>
    <ul class="hy-points">
      <li v-for="p in POINTS" :key="p.name"><b>{{ t(`home.harnsy.${p.name}`) }}</b><span v-if="p.text">{{ t(`home.harnsy.${p.text}`) }}</span></li>
    </ul>
  </section>
</template>

<style src="~/components/home/harnsy.css"></style>

<style scoped>
.hy {
  scroll-margin-top: 64px;
}

.hy-map :deep(svg),
.hy-map img {
  display: block;
  width: 100%;
  height: 100%;
}

.hy-map img {
  object-fit: cover;
  object-position: 100% 50%;
}

/* Below 1440 px the map comes closer: the words end before it. */
@container (min-width: 1240px) {
  .hy .hy-in .hy-lead {
    max-width: min(520px, calc(100cqi - 850px));
  }
}

/* On a phone the map is a strip above the words: cut at the top, where it is
   empty, and the logo keeps the height of its mark free around it. */
@container (max-width: 760px) {
  .hy .hy-map {
    display: block;
    position: relative;
    height: auto;
    aspect-ratio: 390 / 226;
    margin-bottom: 26px;
  }

  .hy-map :deep(svg),
  .hy-map img {
    height: auto;
    aspect-ratio: 390 / 300;
    margin-top: calc(-76 / 390 * 100%);
  }
}
</style>
