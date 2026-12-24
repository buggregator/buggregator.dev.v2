<script setup lang="ts">
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import StoryError from '~/components/home/story/StoryError.vue'
import StoryFix from '~/components/home/story/StoryFix.vue'
import StoryLlm from '~/components/home/story/StoryLlm.vue'
import StoryLogs from '~/components/home/story/StoryLogs.vue'
import StoryMail from '~/components/home/story/StoryMail.vue'
import StoryMetrics from '~/components/home/story/StoryMetrics.vue'
import StoryTrace from '~/components/home/story/StoryTrace.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { homeFeature } from '~/data/home-features'
import { type StepId, stepAnchor, stepOfAnchor, STORY_STEPS, TIMEOUTS } from '~/data/home-story'

// «Did the payment fail?»: one panel, six steps. The list on the left is a
// tab list (click, arrows, Home, End), «Next» goes on; on a phone it is a row
// of icons above the panel. All six panels are in the server HTML; without
// JavaScript they stand under each other (<noscript> in pages/index.vue).
const { t } = useI18n()

const PICTURES = { error: StoryError, trace: StoryTrace, logs: StoryLogs, metrics: StoryMetrics, mail: StoryMail, llm: StoryLlm }
const ids = STORY_STEPS.map(s => s.id)
const steps = STORY_STEPS.map(s => ({ ...s, to: homeFeature(s.feature).to }))

const active = ref<StepId>('error')
const { setTabRef, tabindex, onKeydown } = useRovingTabs(ids, active, { vertical: true })

// The answers of the steps passed so far.
const reached = ref(0)
watch(active, (id) => { reached.value = Math.max(reached.value, ids.indexOf(id)) })

const nextId = computed(() => ids[ids.indexOf(active.value) + 1])
const nextText = computed(() => nextId.value ? t('home.story.next', { name: t(`home.story.steps.${nextId.value}.name`) }) : t('home.story.restart'))
const board = ref<HTMLElement | null>(null)
const NAVBAR = 64
const scrollToStory = () => {
  const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  board.value?.scrollIntoView({ block: 'start', behavior: isStill ? 'instant' : 'smooth' })
}

/** «Next». On a low screen the start of the new step may be above it: go there. */
async function goOn() {
  active.value = nextId.value ?? ids[0]!
  await nextTick()
  const top = document.getElementById(stepAnchor(active.value))?.getBoundingClientRect().top ?? NAVBAR
  if (top < NAVBAR) scrollToStory()
}

/** Show a step and bring the panel to the screen, with the focus on it. */
async function open(id: StepId) {
  active.value = id
  await nextTick()
  scrollToStory()
  document.getElementById(stepAnchor(id))?.focus({ preventScroll: true })
}
defineExpose({ open })

// An address with a step in it: /#st-trace.
onMounted(() => {
  const id = stepOfAnchor(window.location.hash)
  if (id) open(id)
})
</script>

<template>
  <FeatureSection id="story" tone="mid" :title="t('home.story.title')" :lead="t('home.story.lead')">
    <div ref="board" class="home-story">
      <div class="home-story__side">
        <p class="home-story__question">{{ t('home.story.question') }}</p>
        <div class="home-story__tabs" role="tablist" aria-orientation="vertical" :aria-label="t('home.story.where')" @keydown="onKeydown">
          <button
            v-for="(s, i) in steps"
            :id="`tab-${s.id}`"
            :key="s.id"
            :ref="el => setTabRef(s.id, el)"
            type="button"
            role="tab"
            :aria-selected="active === s.id"
            :aria-controls="stepAnchor(s.id)"
            :tabindex="tabindex(s.id)"
            @click="active = s.id"
          >
            <FeatureIcon :name="s.icon" />
            <span class="home-story__name">
              <b>{{ t(`home.story.steps.${s.id}.name`) }}</b>
              <span :class="{ 'is-reached': i <= reached }">{{ t(`home.story.steps.${s.id}.answer`) }}</span>
            </span>
          </button>
        </div>
      </div>

      <div class="home-story__main">
        <div class="home-story__panels">
          <div
            v-for="s in steps"
            :id="stepAnchor(s.id)"
            :key="s.id"
            class="home-story__panel"
            :class="{ 'is-on': active === s.id }"
            role="tabpanel"
            :aria-labelledby="`tab-${s.id}`"
            tabindex="-1"
          >
            <p class="home-story__label"><FeatureIcon :name="s.icon" />{{ t(`home.story.steps.${s.id}.name`) }}<span>{{ s.at }}</span></p>
            <h3>{{ t(`home.story.steps.${s.id}.title`) }}</h3>
            <p class="home-story__text">{{ t(`home.story.steps.${s.id}.text`, { n: TIMEOUTS }) }}</p>
            <component :is="PICTURES[s.id]" />
            <NuxtLink v-if="s.to" :to="s.to" class="home-link home-story__page">{{ t('home.story.open') }}<FeatureIcon name="arrow-right" /></NuxtLink>
          </div>
        </div>
        <button type="button" class="site-button site-button--second home-story__next" @click="goOn">
          {{ nextText }}<FeatureIcon v-if="nextId" name="arrow-right" />
        </button>
      </div>
    </div>
    <StoryFix />
  </FeatureSection>
</template>

<style scoped>
.home-story {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 48px;
  scroll-margin-top: 92px;
}

.home-story__question {
  margin-bottom: 14px;
  font-size: 20px;
  font-weight: 700;
}

.home-story__tabs {
  --icon-size: 20px;

  display: grid;
  gap: 2px;
}

.home-story__tabs button {
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  gap: 14px;
  padding: 11px 12px;
  border-radius: 10px;
  font-size: 14px;
  line-height: 1.4;
  text-align: left;
  color: var(--text-on-dark-secondary);
}

.home-story__tabs button:hover {
  background: var(--bg-surface);
}

.home-story__tabs button[aria-selected="true"] {
  color: #fff;
  background: var(--bg-elevated);
}

.home-story__tabs button[aria-selected="true"] > .feature-icon {
  color: var(--accent-blue);
}

.home-story__name b {
  display: block;
  font-size: 15px;
  font-weight: 600;
  color: var(--home-text);
}

[aria-selected="true"] .home-story__name b {
  color: #fff;
}

.home-story__name > span {
  visibility: hidden;
  opacity: 0;
  transition: opacity 0.3s;
}

.home-story__name > .is-reached {
  visibility: visible;
  opacity: 1;
}

.home-story__main {
  min-width: 0;
}

/* All steps share one cell: the panel is as tall as the tallest of them, so
   nothing below moves when the step changes. */
.home-story__panels {
  display: grid;
}

.home-story__panel {
  grid-area: 1 / 1;
  visibility: hidden;
  min-width: 0;
  outline: 0;
}

.home-story__panel.is-on {
  visibility: visible;
}

.home-story__label {
  --icon-size: 20px;

  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
  color: var(--home-text);
}

.home-story__label .feature-icon {
  color: var(--accent-blue);
}

.home-story__label > span:last-child {
  margin-left: 6px;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 400;
  color: var(--text-on-dark-secondary);
}

.home-story__panel h3 {
  font-size: 26px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
}

.home-story__text {
  max-width: 44em;
  margin: 8px 0 20px;
  line-height: 1.6;
  color: var(--text-on-dark-secondary);
}

.home-story__page {
  margin-top: 10px;
}

.home-story__next {
  margin-top: 14px;
}

@media (max-width: 1199px) {
  .home-story {
    grid-template-columns: 230px minmax(0, 1fr);
    gap: 32px;
  }
}

@media (max-width: 767px) {
  .home-story {
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
    scroll-margin-top: 76px;
  }

  .home-story__question {
    margin-bottom: 8px;
    font-size: 16px;
  }

  .home-story__tabs {
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 4px;
  }

  .home-story__tabs button {
    position: relative;
    grid-template-columns: 1fr;
    place-items: center;
    min-height: 44px;
    padding: 0;
    border: 1px solid var(--border-default);
  }

  .home-story__tabs button[aria-selected="true"] {
    border-color: var(--accent-blue);
  }

  .home-story__name {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }

  .home-story__panel:not(.is-on) {
    display: none;
  }

  .home-story__panel h3 {
    font-size: 22px;
  }

  .home-story__next {
    width: 100%;
  }
}
</style>
