<script setup lang="ts">
import { PAUSE_ICON, STATE_ICONS } from '~/components/features/cron-monitoring/cron-icons'
import CronTimeline from '~/components/features/cron-monitoring/CronTimeline.vue'
import { useCronNight } from '~/components/features/cron-monitoring/useCronNight'
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { CRON_MOMENTS, type CronMoment } from '~/data/cron-demo'
import { SITE_ICONS } from '~/data/feature-icons'
import { clockOf } from '~/shared/lib/cron/night'

// The hero of /features/cron-monitoring: one night of six jobs. The visitor
// drags the clock, plays the night or goes to a moment of it.
const night = ref<HTMLElement | null>(null)
const story = ref<HTMLElement | null>(null)
const { now, chosen, isPlaying, report, summary, goTo, togglePlay, showMoment, pick, pickLast } = useCronNight(night)

// On a phone the moments scroll sideways: the chosen one comes to the middle.
function chooseMoment(moment: CronMoment, event: MouseEvent) {
  showMoment(moment)
  const button = event.currentTarget as HTMLElement
  const box = story.value!
  const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  box.scrollTo({ left: button.offsetLeft - (box.clientWidth - button.offsetWidth) / 2, behavior: isCalm ? 'auto' : 'smooth' })
}
</script>

<template>
  <section class="cron-hero">
    <div class="cron-hero__wrap">
      <FeatureIntro
        feature="cron"
        layout="row"
        title="See what your cron jobs did last night, and what they did not"
        text="Each job reports when it starts and when it ends. Buggregator knows the schedule, so it also sees the run that never came."
      />
      <div ref="night" class="cron-hero__night">
        <div ref="story" class="cron-hero__story">
          <button type="button" class="cron-hero__play" @click="togglePlay">
            <FeatureIcon :svg="isPlaying ? PAUSE_ICON : SITE_ICONS.play" />{{ isPlaying ? 'Pause' : 'Play the night' }}
          </button>
          <ol aria-label="Moments of the night">
            <li v-for="moment in CRON_MOMENTS" :key="moment.at">
              <button type="button" class="cron-hero__moment" :aria-pressed="Math.floor(now) === moment.at" @click="chooseMoment(moment, $event)">
                <b>{{ clockOf(moment.at) }}</b>{{ moment.label }}
              </button>
            </li>
          </ol>
          <p class="cron-hero__summary">{{ summary }}</p>
        </div>
        <CronTimeline :now="now" :chosen="chosen" @move="goTo($event)" @pick="pick" @pick-last="pickLast" />
        <div class="cron-hero__report" :aria-live="isPlaying ? 'off' : 'polite'">
          <div>
            <p class="cron-hero__title"><FeatureIcon :svg="STATE_ICONS[report.icon]" :class="`cron-hero__mark--${report.tone}`" />{{ report.title }}</p>
            <p class="cron-hero__text">{{ report.text }}</p>
          </div>
          <pre>{{ report.output }}</pre>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cron-hero {
  padding: var(--feature-hero-top) 0 56px;
  background: radial-gradient(ellipse 60% 60% at 60% 30%, rgba(99, 102, 241, 0.1), transparent 70%) theme('colors.landing-deepest');
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.cron-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.cron-hero :deep(.feature-intro__title) {
  max-width: 18em;
}

.cron-hero__night {
  margin-top: 22px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: #0b0e18;
}

.cron-hero__story {
  position: relative;
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 14px 18px;
  overflow-x: auto;
  scrollbar-width: none;
  border-bottom: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
}

.cron-hero__story ol {
  display: flex;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cron-hero__story button {
  min-height: 36px;
  padding: 0 13px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-base');
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.code.text');
}

.cron-hero__story button:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.cron-hero__story button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.cron-hero__moment b {
  margin-right: 7px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
}

.cron-hero__story .cron-hero__moment[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

/* As wide as «Play the night», so the moments stay where they are. */
.cron-hero__story .cron-hero__play {
  --icon-size: 17px;

  display: inline-flex;
  flex: none;
  gap: 8px;
  align-items: center;
  justify-content: center;
  min-width: 144px;
  border-color: transparent;
  background: theme('colors.accent.strong');
  color: #fff;
}

.cron-hero__story .cron-hero__play:hover {
  background: theme('colors.accent.strong-hover');
}

.cron-hero__summary {
  margin-left: auto;
  font-size: 14.5px;
  white-space: nowrap;
  color: theme('colors.code.text');
}

.cron-hero__report {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 22px;
  min-height: 132px;
  padding: 18px;
  border-top: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
}

.cron-hero__title {
  --icon-size: 20px;

  display: flex;
  gap: 9px;
  align-items: center;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.4;
}

.cron-hero__mark--ok { color: var(--cron-ok); }
.cron-hero__mark--err { color: var(--cron-err); }
.cron-hero__mark--miss { color: var(--cron-miss); }
.cron-hero__mark--run { color: var(--cron-run); }
.cron-hero__mark--wait { color: var(--cron-wait); }

/* Two lines at least: the page below does not move with the text. */
.cron-hero__text {
  min-height: 45px;
  margin-top: 5px;
  font-size: 15px;
  line-height: 1.5;
  color: #c3c8d0;
}

/* Three lines, the longest output: the page below does not move. */
.cron-hero__report pre {
  min-height: 88px;
  padding: 12px 14px;
  border: 1px solid theme('colors.code.border');
  border-radius: 9px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

@media (max-width: 1279px) {
  .cron-hero__summary {
    display: none;
  }
}

@media (max-width: 899px) {
  .cron-hero__report {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .cron-hero {
    padding: var(--feature-hero-top) 0 44px;
  }

  .cron-hero__wrap {
    padding: 0 16px;
  }

  .cron-hero__night {
    margin: 20px -8px 0;
  }

  .cron-hero__story {
    padding: 12px;
  }

  .cron-hero__story button {
    min-height: 44px;
  }

  .cron-hero__report {
    gap: 14px;
    padding: 14px 12px;
  }

  /* Small enough for the lines of the jobs not to break. */
  .cron-hero__report pre {
    min-height: 83px;
    font-size: 11.5px;
  }

  /* The longest text has four lines here. */
  .cron-hero__text {
    min-height: 90px;
  }
}
</style>
