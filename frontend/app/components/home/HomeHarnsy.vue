<script setup lang="ts">
// Where a request to Buggregator goes: the block of harnsy in its own brand
// (harnsy.css), after «Open source». Its words (home.harnsy) are agreed with
// harnsy in each language: no edits.
const { t, locale } = useI18n()
const { trackEvent } = useGtag()
const prefix = computed(() => (locale.value === 'en' ? '' : locale.value))
const url = computed(() => `https://harnsy.dev/${prefix.value && `${prefix.value}/`}getting-started?utm_source=buggregator&utm_medium=site&utm_campaign=built-with-harnsy&utm_content=home-block`)
const track = (text: string) => trackEvent('cta_click', { cta_location: 'harnsy', cta_text: text })

// The ways on the map are drawn once, when the block comes on the screen. Until
// it is near, the map is a picture; without the script it stays one.
const PHONE = '(max-width: 760px)'
// The map has words: «you», the request, what comes out.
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
      <p class="hy-same">{{ t('home.harnsy.same') }}</p>
      <a class="hy-btn" :href="url" target="_blank" rel="noopener" @click="track('harnsy_site')">{{ t('home.harnsy.cta') }}</a>
    </div>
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

/* The words may be higher than the map: its ground ends softly. */
@container (min-width: 761px) {
  .hy-map {
    mask-image: linear-gradient(#000 88%, transparent);
  }
}

/* On a phone the map is a strip above the words. */
@container (max-width: 760px) {
  .hy .hy-map {
    display: block;
    position: relative;
    height: auto;
    aspect-ratio: 390 / 292;
    margin-bottom: 14px;
  }
}
</style>
