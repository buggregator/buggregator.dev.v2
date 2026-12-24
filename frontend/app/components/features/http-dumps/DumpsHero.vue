<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import ReplayLog from './ReplayLog.vue'
import ReplayWindow from './ReplayWindow.vue'
import { useReplay } from './useReplay'

// The hero of /features/http-dumps: the replay of a captured webhook, with
// its signature counted live and the answer of the visitor's «handler».
const replay = useReplay()
const { log } = replay
</script>

<template>
  <section class="dumps-hero">
    <div class="dumps-hero__wrap">
      <FeatureIntro
        class="dumps-hero__intro"
        feature="httpDumps"
        title="Catch a webhook once. Send it again until it works"
        text="Your handler crashed on a webhook. Buggregator has the whole request, byte for byte. Fix the code and send the same one again, as it came or changed."
        app-href="#screen"
      />
      <ReplayWindow class="dumps-hero__window" :replay="replay" />
      <ReplayLog class="dumps-hero__log" :log="log" />
    </div>
  </section>
</template>

<style scoped>
.dumps-hero {
  padding: 100px 0 56px;
  background: radial-gradient(ellipse 45% 60% at 70% 30%, rgba(52, 211, 153, 0.07), transparent 70%) theme('colors.landing-deepest');
}

.dumps-hero__wrap {
  display: grid;
  grid-template: "intro window" auto "log window" 1fr / minmax(0, 392px) minmax(0, 1fr);
  gap: 26px 48px;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.dumps-hero__intro { grid-area: intro; }
.dumps-hero__window { grid-area: window; align-self: start; }
.dumps-hero__log { grid-area: log; }

@media (max-width: 1239px) {
  .dumps-hero__wrap {
    grid-template: "intro log" auto "window window" auto / minmax(0, 1.2fr) minmax(0, 1fr);
    gap: 26px 40px;
  }
}

@media (max-width: 899px) {
  .dumps-hero__wrap {
    grid-template: "intro" auto "window" auto "log" auto / minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .dumps-hero {
    padding-top: 90px;
  }

  .dumps-hero__wrap {
    padding: 0 16px;
  }

  .dumps-hero__window {
    margin: 0 -8px;
  }
}
</style>
