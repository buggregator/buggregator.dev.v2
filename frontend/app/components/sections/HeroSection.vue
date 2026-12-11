<script setup lang="ts">
import HeroCommand from '~/components/sections/HeroSection/HeroCommand.vue'
import HeroSignal from '~/components/sections/HeroSection/HeroSignal.vue'
import HeroTourVideo from '~/components/sections/HeroSection/HeroTourVideo.vue'
import { HOME_VIDEO, VIDEOS, videoLength } from '~/data/feature-videos'
import { FEATURE_RELEASE } from '~/data/features'
import type { Look } from '~/data/signal'

// First screen, «Signal» (#9685, design #9652 concept B): one full screen,
// the copy in the centre over a field of oscilloscope lines (HeroSignal).
// Who and what, one line about other languages, one `docker run` with Copy,
// three quiet links (the tour video, other ways to install, AI setup).
// The real interface follows as its own block (ProductPreviewSection).
// Elements marked `data-signal` are what the lines keep clear of.
const { t } = useI18n()
const { trackEvent } = useGtag()

// Docs page that walks an AI assistant through the setup.
const AGENT_SETUP_URL = 'https://docs.buggregator.dev/agent-setup.html'

const copy = ref<HTMLElement | null>(null)

// Two backings for the copy, side by side for the owner (#9685 rework):
// ?bg=dense — the lines keep going under the copy, dimmed;
// ?bg=panel — the copy sits on a glass panel. Read on the server too: no mismatch.
const route = useRoute()
const look = computed<Look>(() => (route.query.bg === 'panel' ? 'panel' : 'dense'))

// The overview video, in a dialog (HeroTourVideo, #9525).
const tour = ref<InstanceType<typeof HeroTourVideo> | null>(null)
const tourLength = videoLength(VIDEOS[HOME_VIDEO]!.seconds)
const watchTour = () => {
  trackEvent('cta_click', { cta_location: 'hero', cta_text: 'watch_tour' })
  tour.value?.open()
}
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <HeroSignal :copy="copy" :look="look" />

    <div ref="copy" class="hero__inner" :class="`hero__inner--${look}`">
      <div v-if="look === 'panel'" class="hero__panel" aria-hidden="true" data-signal="box" />
      <a
        :href="FEATURE_RELEASE.url"
        target="_blank"
        rel="noopener"
        class="hero__badge hero-stagger"
        style="--i: 0"
        data-signal="box"
      ><span class="hero__badge-new">{{ t('hero.badge.new') }}</span> {{ t('hero.badge.release', { version: FEATURE_RELEASE.tag }) }}</a>

      <h1 id="hero-title" class="hero__title hero-stagger" style="--i: 1" data-signal>
        {{ t('hero.headline') }} <span class="hero__title-sub">{{ t('hero.headlineSub') }}</span>
      </h1>

      <p class="hero__lead hero-stagger" style="--i: 2" data-signal>{{ t('hero.subheadline') }}</p>
      <p class="hero__langs hero-stagger" style="--i: 2" data-signal>{{ t('hero.languages') }}</p>

      <div class="hero__action hero-stagger" style="--i: 3">
        <HeroCommand class="hero__cmd" data-signal="box" />
        <!-- Secondary ways in: quiet links with an icon, no plates. -->
        <div class="hero__under" data-signal>
          <button
            type="button"
            class="hero__alt"
            data-test="hero-tour"
            @click="watchTour"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" /><path d="m10 8.5 5 3.5-5 3.5v-7Z" />
            </svg>
            {{ t('hero.tour') }}
            <span class="hero__dur">{{ tourLength }}</span>
          </button>
          <a
            href="#how-it-works"
            class="hero__alt"
            @click="trackEvent('cta_click', { cta_location: 'hero', cta_text: 'other_ways' })"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" />
            </svg>
            {{ t('hero.install.otherWays') }}
          </a>
          <a
            :href="AGENT_SETUP_URL"
            target="_blank"
            rel="noopener"
            class="hero__alt"
            @click="trackEvent('cta_click', { cta_location: 'hero', cta_text: 'agent_setup' })"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3v3M12 18v3M3 12h3M18 12h3" /><path d="m12 8 1.2 2.8L16 12l-2.8 1.2L12 16l-1.2-2.8L8 12l2.8-1.2L12 8Z" />
            </svg>
            {{ t('hero.aiAgent') }}
          </a>
        </div>
        <p class="hero__trust" data-signal>{{ t('hero.trustLine') }}</p>
      </div>
    </div>

    <HeroTourVideo ref="tour" />
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  min-height: 100vh;
  min-height: 100svh;
  background-color: theme('colors.section-dark');
}

.hero__inner {
  position: relative;
  z-index: 1;
  max-width: 960px;
  margin: 0 auto;
  padding: 150px 32px 72px;
  text-align: center;
}

.hero__inner > :not(.hero__panel) {
  position: relative;
}

/* ?bg=panel: a glass panel under the copy; the lines show through, blurred. */
.hero__panel {
  position: absolute;
  top: 118px;
  bottom: 40px;
  /* Narrower than the block: the side bands keep room for event labels. */
  left: 48px;
  right: 48px;
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  background:
    radial-gradient(ellipse 70% 45% at 50% 0%, rgba(96, 165, 250, 0.09), transparent 70%),
    linear-gradient(180deg, rgba(22, 25, 32, 0.55), rgba(12, 14, 20, 0.72));
  -webkit-backdrop-filter: blur(14px) saturate(120%);
  backdrop-filter: blur(14px) saturate(120%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.06),
    0 30px 80px rgba(0, 0, 0, 0.5),
    0 0 60px rgba(96, 165, 250, 0.05);
}

/* A thin light along the top edge. */
.hero__panel::before {
  content: '';
  position: absolute;
  top: -1px;
  left: 20%;
  right: 20%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.55), transparent);
}

.hero__badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 26px;
  padding: 0 10px 0 4px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 4px;
  background: theme('colors.landing-surface');
  font-family: "JetBrains Mono", monospace;
  font-variant-ligatures: none;
  font-feature-settings: "calt" 0;
  font-size: 12px;
  line-height: 24px;
  color: theme('colors.on-dark.secondary');
  text-decoration: none;
  transition: border-color 150ms ease, color 150ms ease;
}

.hero__badge-new {
  padding: 0 5px;
  border-radius: 3px;
  background: rgba(59, 130, 246, 0.16);
  color: #93c5fd;
  font-size: 10.5px;
  line-height: 18px;
  letter-spacing: 0.06em;
}

.hero__badge:hover {
  border-color: theme('colors.landing-border-hover');
  color: theme('colors.on-dark.primary');
}

.hero__badge:focus-visible,
.hero__alt:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.hero__title {
  max-width: 14em;
  margin: 26px auto 0;
  font-family: "DM Sans", sans-serif;
  font-size: clamp(38px, 4.3vw, 62px);
  font-weight: 600;
  line-height: 1.02;
  letter-spacing: -0.04em;
  color: theme('colors.on-dark.primary');
  text-wrap: balance;
}

.hero__title-sub {
  display: block;
  color: theme('colors.on-dark.secondary');
}

.hero__lead {
  max-width: 640px;
  margin: 22px auto 0;
  font-family: "DM Sans", sans-serif;
  font-size: 19px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.hero__langs {
  margin: 8px 0 0;
  font-family: "DM Sans", sans-serif;
  font-size: 15px;
  line-height: 1.5;
  color: theme('colors.on-dark.muted');
}

.hero__action {
  max-width: 720px;
  margin: 32px auto 0;
}

.hero__cmd {
  background: rgba(13, 17, 23, 0.92);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.02);
}

.hero__under {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 22px;
  margin-top: 16px;
}

.hero__alt {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  color: #c7cbd1;
  font-family: "DM Sans", sans-serif;
  font-size: 14.5px;
  font-weight: 500;
  text-decoration: none;
  transition: color 150ms ease;
}

.hero__alt svg {
  width: 17px;
  height: 17px;
  flex: none;
  color: theme('colors.accent.DEFAULT');
}

.hero__alt:hover {
  color: #fff;
}

.hero__dur {
  padding: 1px 5px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 3px;
  font-family: "JetBrains Mono", monospace;
  font-variant-ligatures: none;
  font-size: 12px;
  color: theme('colors.on-dark.muted');
}

.hero__trust {
  margin: 4px 0 0;
  font-family: "DM Sans", sans-serif;
  font-size: 13px;
  line-height: 1.5;
  color: theme('colors.on-dark.muted');
}

/* ── Stagger ─────────────────────────────────────────────── */
.hero-stagger {
  animation: heroFadeIn 500ms ease-out both;
  animation-delay: calc(var(--i, 0) * 80ms + 100ms);
}

@keyframes heroFadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 639px) {
  .hero__inner {
    padding: 168px 16px 56px;
  }

  .hero__inner--panel {
    padding: 168px 24px 64px;
  }

  .hero__panel {
    top: 140px;
    bottom: 36px;
    left: 8px;
    right: 8px;
    border-radius: 18px;
  }

  .hero__title {
    font-size: 38px;
    line-height: 1.04;
    letter-spacing: -0.03em;
  }

  .hero__lead {
    font-size: 17px;
  }

  .hero__action {
    margin-top: 24px;
  }

  .hero__alt {
    min-height: 44px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-stagger {
    animation: none;
  }
}
</style>
