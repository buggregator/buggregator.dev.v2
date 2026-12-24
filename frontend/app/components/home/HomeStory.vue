<script setup lang="ts">
import HomeHead from '~/components/home/HomeHead.vue'
import HomeLink from '~/components/home/HomeLink.vue'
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

// «Did the payment fail?»: one panel, six steps; in each the orange thing is
// the answer. The list on the left is a tab list (click, arrows, Home, End),
// «Next» goes on; on a phone it is a row of icons above the panel. All six
// panels are in the server HTML; without JavaScript they stand under each
// other (<noscript> in pages/index.vue).
const { t } = useI18n()

const PICTURES = { error: StoryError, trace: StoryTrace, logs: StoryLogs, metrics: StoryMetrics, mail: StoryMail, llm: StoryLlm }
const ids = STORY_STEPS.map(s => s.id)

const active = ref<StepId>('error')
const { setTabRef, tabindex, onKeydown } = useRovingTabs(ids, active, { vertical: true })

// The answers of the steps passed so far stay.
const reached = ref(0)
watch(active, (id) => { reached.value = Math.max(reached.value, ids.indexOf(id)) })

const page = computed(() => homeFeature(STORY_STEPS.find(s => s.id === active.value)!.feature).to)
const nextId = computed(() => ids[ids.indexOf(active.value) + 1])
const nextText = computed(() => nextId.value ? t('home.story.next', { name: t(`home.story.steps.${nextId.value}.name`) }) : t('home.story.restart'))
const board = ref<HTMLElement | null>(null)
const NAVBAR = 72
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
  <section id="story" class="sec story" aria-labelledby="home-story-title">
    <HomeHead id="home-story-title" :title="t('home.story.title')" :lead="t('home.story.lead')" />
    <div ref="board" class="choose">
      <div>
        <p class="question">{{ t('home.story.question') }}</p>
        <div class="picks" role="tablist" aria-orientation="vertical" :aria-label="t('home.story.where')" @keydown="onKeydown">
          <button
            v-for="(s, i) in STORY_STEPS"
            :id="`tab-${s.id}`"
            :key="s.id"
            :ref="el => setTabRef(s.id, el)"
            type="button"
            role="tab"
            class="hold"
            :aria-selected="active === s.id"
            :aria-controls="stepAnchor(s.id)"
            :tabindex="tabindex(s.id)"
            @click="active = s.id"
          >
            <FeatureIcon :name="s.icon" class="ico" />
            <b>{{ t(`home.story.steps.${s.id}.name`) }}</b>
            <small :hidden="i > reached">{{ t(`home.story.steps.${s.id}.answer`) }}</small>
          </button>
        </div>
      </div>

      <div class="story__main">
        <div class="story__parts">
          <div
            v-for="s in STORY_STEPS"
            :id="stepAnchor(s.id)"
            :key="s.id"
            class="part"
            :class="{ 'is-on': active === s.id }"
            role="tabpanel"
            :aria-labelledby="`tab-${s.id}`"
            tabindex="-1"
          >
            <span class="at">{{ t(`home.story.steps.${s.id}.name`) }} · {{ s.at }}</span>
            <h3>{{ t(`home.story.steps.${s.id}.title`) }}</h3>
            <p>{{ t(`home.story.steps.${s.id}.text`, { n: TIMEOUTS }) }}</p>
            <component :is="PICTURES[s.id]" class="part__picture" />
          </div>
        </div>
        <div class="links story__next">
          <HomeLink :to="page">{{ t('home.story.open') }}</HomeLink>
          <button type="button" class="btn second" @click="goOn">{{ nextText }}<FeatureIcon v-if="nextId" name="arrow-right" /></button>
        </div>
      </div>
    </div>
    <StoryFix />
  </section>
</template>

<style scoped>
.choose {
  scroll-margin-top: 100px;
}

.story__main {
  min-width: 0;
}

/* All steps share one cell: the panel is as tall as the tallest of them, so
   nothing below moves when the step changes. The picture takes the rest. */
.story__parts {
  display: grid;
}

.part {
  display: flex;
  flex-direction: column;
  grid-area: 1 / 1;
  visibility: hidden;
  min-width: 0;
}

.part.is-on {
  visibility: visible;
}

.part__picture {
  flex: 1;
}

.story__next {
  align-items: center;
  justify-content: space-between;
}

@container (max-width: 760px) {
  /* A row of icons: the mark is a line under the icon. */
  .story .picks .hold::after {
    inset: auto 8px 0;
    width: auto;
    height: 2px;
  }

  .part:not(.is-on) {
    display: none;
  }

  .story__next .btn {
    width: 100%;
  }
}
</style>
