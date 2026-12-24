<script setup lang="ts">
// Who builds Buggregator: the block of harnsy in its own brand (harnsy.css).
// Its words are agreed with harnsy and stay as they are, English on every page.
const { trackEvent } = useGtag()
const URL = 'https://harnsy.dev/?utm_source=buggregator&utm_medium=site&utm_campaign=built-with-harnsy&utm_content=home-block'
const track = (text: string) => trackEvent('cta_click', { cta_location: 'harnsy', cta_text: text })
const POINTS = [
  { name: 'Works with Claude Code, Codex, OpenCode and Google Antigravity', text: 'On the plan you already pay for' },
  { name: 'Runs on your computer' },
  { name: 'About 15 minutes to set up' },
  { name: 'Free for 2 projects' },
]

// The ways on the map are drawn once, when the block comes on the screen. Until
// it is near, the map is a picture; without the script it stays one.
const PHONE = '(max-width: 760px)'
const block = ref<HTMLElement | null>(null)
const map = ref('')
const isDrawn = ref(false)
useSeenOnce(block, async () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  map.value = await $fetch<string>(`/brand/harnsy/map${window.matchMedia(PHONE).matches ? '-phone' : ''}.svg`, { responseType: 'text' })
}, { rootMargin: '500px' })
useSeenOnce(block, () => { isDrawn.value = true }, { threshold: 0.35 })
</script>

<template>
  <section id="harnsy" ref="block" class="hy" :class="map && (isDrawn ? 'is-drawn' : 'is-waiting')" lang="en" aria-labelledby="hy-title">
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div v-if="map" class="hy-map" aria-hidden="true" v-html="map" />
    <picture v-else class="hy-map">
      <source :media="PHONE" srcset="/brand/harnsy/map-phone.svg">
      <img src="/brand/harnsy/map.svg" alt="" loading="lazy">
    </picture>
    <div class="hy-in">
      <a class="hy-logo" :href="URL" target="_blank" rel="noopener" @click="track('harnsy_badge')"><img src="/brand/harnsy/logo.svg" alt="harnsy" width="149" height="40" loading="lazy"></a>
      <h2 id="hy-title">Describe what you need. <em>Get finished work back.</em></h2>
      <p class="hy-lead">Explain your tasks and weekly processes in plain words. harnsy runs them with your AI team, checks the work and delivers results.</p>
      <div class="hy-go">
        <a class="hy-btn" :href="URL" target="_blank" rel="noopener" @click="track('harnsy_site')">Start free</a>
        <p>The Buggregator team runs its AI agents in harnsy.</p>
      </div>
    </div>
    <ul class="hy-points">
      <li v-for="p in POINTS" :key="p.name"><b>{{ p.name }}</b><span v-if="p.text">{{ p.text }}</span></li>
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
