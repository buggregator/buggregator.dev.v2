<script setup lang="ts">
import type { ShotImage } from '~/components/features/page/AppShot.vue'

// Real screens of 2.23.0 at the width of a panel.
const SCREENS = [
  { id: 'feed', alt: 'The event feed of Buggregator in a narrow panel: an error, a mail and a dump of order NW-20418', title: 'Everything the app just did', text: 'The error, the mail and the dump of one request' },
  { id: 'dump', alt: 'A dump of the order object with the file and line it came from', title: 'The dump, with its line', text: 'Open and close the parts you need' },
  { id: 'mail', alt: 'The mail “Your payment did not go through” as the customer sees it', title: 'The mail Anna would get', text: 'HTML, text and source, nothing was sent' },
]

// The place for one shot of the plugin in a real IDE, panel open, with order
// NW-20418. Put the file into public/features/ and its size here; while this
// is null, nothing is drawn.
const IDE_SHOT = null as (ShotImage & { alt: string, text: string }) | null
</script>

<template>
  <div>
    <figure v-if="IDE_SHOT" class="ide-shot">
      <img :src="IDE_SHOT.src" :width="IDE_SHOT.width" :height="IDE_SHOT.height" :alt="IDE_SHOT.alt" loading="lazy" decoding="async">
      <figcaption>{{ IDE_SHOT.text }}</figcaption>
    </figure>
    <div class="screens">
      <figure v-for="screen in SCREENS" :key="screen.id">
        <div class="screens__panel" data-theme="dark">
          <p class="screens__head" aria-hidden="true">Buggregator<span>Web UI</span></p>
          <img :src="`/features/jetbrains-${screen.id}.webp`" width="860" height="1640" :alt="screen.alt" loading="lazy" decoding="async">
        </div>
        <figcaption>{{ screen.title }}<span>{{ screen.text }}</span></figcaption>
      </figure>
    </div>
  </div>
</template>

<style scoped>
.ide-shot {
  margin: 0 0 40px;
}

.ide-shot img {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 12px;
}

.ide-shot img,
.screens img {
  display: block;
  width: 100%;
  height: auto;
}

.screens {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;
}

.screens figure {
  min-width: 0;
  margin: 0;
}

.screens__panel {
  overflow: hidden;
  border-radius: 12px;
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--line), var(--shadow-window);
  color: var(--text);
}

.screens__head {
  display: flex;
  gap: 8px;
  align-items: center;
  height: 38px;
  padding: 0 12px;
  background: var(--surface-2);
  font-size: 13px;
  font-weight: 600;
}

.screens__head span {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 8px;
  box-shadow: inset 0 -2px theme('colors.accent.DEFAULT');
  font-weight: 400;
}

figcaption {
  margin-top: 18px;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.5;
}

.screens figcaption span {
  display: block;
  font-size: 15.5px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 767px) {
  .screens {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
