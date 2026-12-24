<script setup lang="ts">
import FeatureHeroVideo from '~/components/features/FeatureHeroVideo.vue'
import EnMarker from '~/components/ui/EnMarker.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import { FEATURE_WINDOWS, neighbour, windowDocs, windowVideo } from '~/data/feature-windows'
import { FEATURE_PAGES, type FeatureId } from '~/data/features'

// One tool in short, over the home page: open(id). A modal <dialog>: Esc, the
// focus inside and its way back to the row are the browser's.
const { t } = useI18n()

const dialog = ref<HTMLDialogElement | null>(null)
const id = ref<FeatureId | null>(null)
const feature = computed(() => id.value && FEATURE_PAGES[id.value])
const video = computed(() => id.value ? windowVideo(id.value) : undefined)

async function open(feature: FeatureId) {
  id.value = feature
  await nextTick()
  // The page under it keeps its width: only a scrollbar that took room leaves some.
  const page = document.documentElement
  page.style.scrollbarGutter = window.innerWidth > page.clientWidth ? 'stable' : ''
  dialog.value?.showModal()
}
function onClose() {
  id.value = null
  document.documentElement.style.scrollbarGutter = ''
}
onBeforeUnmount(onClose)
const close = () => dialog.value?.close()
const go = (step: 1 | -1) => { id.value = neighbour(id.value!, step) }
const nameOf = (step: 1 | -1) => FEATURE_PAGES[neighbour(id.value!, step)].label

defineExpose({ open })
</script>

<template>
  <!-- Closed, it is empty: a video stops and unloads. -->
  <dialog ref="dialog" class="tool-window" aria-labelledby="tool-window-title" @close="onClose" @click.self="close">
    <div v-if="id && feature" class="tool-window__box">
      <header>
        <FeatureIcon :name="feature.icon" class="tool-window__icon" />
        <div class="tool-window__name">
          <h3 id="tool-window-title" tabindex="-1" autofocus>{{ feature.label }}</h3>
          <span v-if="feature.isNew" class="fresh">{{ t('featureMenu.new') }}</span>
        </div>
        <div class="tool-window__buttons">
          <button type="button" class="is-back" :aria-label="t('home.features.window.previous', { name: nameOf(-1) })" :title="nameOf(-1)" @click="go(-1)"><FeatureIcon name="chevron-right" /></button>
          <button type="button" :aria-label="t('home.features.window.next', { name: nameOf(1) })" :title="nameOf(1)" @click="go(1)"><FeatureIcon name="chevron-right" /></button>
          <button type="button" :aria-label="t('home.features.window.close')" @click="close"><FeatureIcon name="times" /></button>
        </div>
      </header>
      <FeatureHeroVideo v-if="video" :key="id" class="tool-window__video" :videos="[video]" is-repeated />
      <div v-else class="tool-window__shot">
        <img :key="id" :src="`/features/${FEATURE_WINDOWS[id].shot}.webp`" :alt="t('home.features.window.shot', { name: feature.label })">
      </div>
      <p aria-live="polite">{{ t(`home.features.about.${id}`) }}</p>
      <footer>
        <a :href="windowDocs(id)" target="_blank" rel="noopener" class="site-button" data-cta-location="feature_window">{{ t('home.features.window.docs') }}<EnMarker /></a>
        <SiteLink :to="feature.to">{{ t('home.features.window.page') }}<EnMarker /></SiteLink>
      </footer>
    </div>
  </dialog>
</template>

<style scoped>
/* The top edge stays where it is from tool to tool, so do the buttons on it. */
.tool-window {
  width: min(680px, calc(100vw - 48px));
  max-width: none;
  max-height: none;
  margin: max(24px, calc(50vh - 350px)) auto auto;
  padding: 0;
  border: 0;
  border-radius: 14px;
  color: var(--text);
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line), var(--shadow-window);
}

.tool-window::backdrop {
  background: rgb(5 8 16 / 0.82);
}

.tool-window__box {
  max-height: calc(100vh - 48px);
  padding: 18px 24px 24px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

header {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 16px;
}

.tool-window__icon {
  --icon-size: 28px;
  --icon-accent: var(--accent-text);
}

h3 {
  font-size: 25px;
  line-height: 1.2;
  outline: none;
}

.tool-window__name {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 2px 10px;
  align-items: center;
  min-width: 0;
}

.fresh { margin-left: 0; }

.tool-window__buttons {
  display: flex;
  gap: 4px;
}

.tool-window__buttons button {
  --icon-size: 20px;

  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: var(--r);
  color: var(--text-2);
}

.tool-window__buttons button:hover {
  color: var(--text);
  background: var(--surface-2);
}

.is-back :deep(svg) {
  transform: scaleX(-1);
}

:is(button, a):focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 2px;
}

.tool-window__video {
  --video-margin: 0;
  --video-width: none;
}

.tool-window__shot {
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 12px;
  background: var(--bg);
  box-shadow: 0 0 0 1px var(--line);
}

.tool-window__shot img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 0 0;
}

p {
  min-height: 4.65em;
  margin: 18px 0 20px;
  font-size: 17px;
  line-height: 1.55;
  color: var(--text-2);
  text-wrap: pretty;
}

footer {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  align-items: center;
}

/* On the blue button the mark takes the colour of its words. */
.site-button :deep(.site-tag) {
  color: inherit;
  background: transparent;
  box-shadow: inset 0 0 0 1px currentColor;
}

/* A phone: a sheet from below. */
@media (max-width: 639px) {
  .tool-window {
    width: 100%;
    margin: auto 0 0;
    border-radius: 18px 18px 0 0;
  }

  .tool-window__box {
    max-height: calc(100dvh - 32px);
    padding: 12px 16px calc(20px + env(safe-area-inset-bottom));
  }

  header { gap: 10px; }
  h3 { font-size: 21px; }
  .tool-window__buttons { gap: 0; }
  p { min-height: 9.3em; font-size: 16px; }
  header { min-height: 50px; }
  footer .site-button { width: 100%; }
}

@media (prefers-reduced-motion: no-preference) {
  .tool-window[open] { animation: tool-window-in 180ms ease-out; }

  @keyframes tool-window-in {
    from { opacity: 0; transform: translateY(var(--window-from, 10px)); }
  }

  @media (max-width: 639px) {
    .tool-window { --window-from: 60px; }
  }
}
</style>

<style>
/* The page under the window stays where it is. */
html:has(.tool-window[open]) {
  overflow: hidden;
}
</style>
