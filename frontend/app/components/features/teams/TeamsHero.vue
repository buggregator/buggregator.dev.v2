<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import TeamAvatar from './TeamAvatar.vue'
import TeamWindow from './TeamWindow.vue'
import { PEOPLE, STORY } from './story'
import { useTeamStory } from './useTeamStory'

// The hero of /features/teams: two people at one server, side by side.
const { index, step, feed, freshIds, isMoving, isTouched, projects, isLight, stop, go, pickProject, toggleTheme } = useTeamStory()

// On a phone the row of steps scrolls: the step on show stays in sight.
const steps = ref<HTMLElement | null>(null)
watch(index, async () => {
  await nextTick()
  const row = steps.value
  const button = row?.children[index.value]
  if (row && button instanceof HTMLElement) row.scrollLeft = button.offsetLeft - row.offsetLeft - 60
})
</script>

<template>
  <section class="teams-hero">
    <div class="teams-hero__wrap">
      <FeatureIntro
        feature="teams"
        layout="row"
        title="One server, and the whole team sees the same error"
        text="Run Buggregator once, on a machine everyone can reach. Each app has its project, people sign in with their work account, and a link opens the very event you mean."
        app-href="#cluster"
        app-label="On Kubernetes"
      />

      <div class="story" @pointerdown="stop" @focusin="stop">
        <div ref="steps" class="story__steps" role="group" aria-label="The story, step by step">
          <button v-for="(s, i) in STORY" :key="s.label" type="button" :aria-pressed="i === index" @click="go(i)">
            <span aria-hidden="true">{{ i + 1 }}</span>{{ s.label }}
          </button>
        </div>
        <div class="story__windows">
          <TeamWindow
            person="ida"
            :screen="step.left"
            :feed="feed"
            :fresh-ids="freshIds"
            :is-light="isLight.ida"
            :is-sharing="step.isSharing"
            :project="projects.ida"
            @update:project="pickProject('ida', $event)"
            @theme="toggleTheme('ida')"
          />
          <TeamWindow
            :person="step.visitor"
            :screen="step.right"
            :feed="feed"
            :fresh-ids="freshIds"
            :is-light="isLight[step.visitor]"
            :project="projects[step.visitor]"
            @update:project="pickProject(step.visitor, $event)"
            @theme="toggleTheme(step.visitor)"
          />
        </div>
        <div class="story__told">
          <!-- While it plays by itself it says nothing to a screen reader. -->
          <div :aria-live="isTouched ? 'polite' : 'off'">
            <h2>{{ step.title }}</h2>
            <p>{{ step.text }}</p>
          </div>
          <div v-if="step.message" :key="index" class="story__message" :class="{ 'is-new': isMoving }">
            <TeamAvatar :initials="PEOPLE[step.message.from].initials" :color="PEOPLE[step.message.from].color" />
            <p><b>{{ PEOPLE[step.message.from].name }}</b><small>{{ step.message.at }}</small><br>{{ step.message.text }}<u v-if="step.message.link">{{ step.message.link }}</u></p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.teams-hero {
  --title-width: 26em;

  padding: var(--feature-hero-top) 0 40px;
  background: theme('colors.landing-deepest');
}

.teams-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.story {
  overflow: hidden;
  margin-top: 22px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: linear-gradient(180deg, #181c25, #10131a);
}

.story__steps {
  display: flex;
  gap: 6px;
  padding: 12px;
  overflow-x: auto;
  border-bottom: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
}

.story__steps button {
  display: flex;
  flex: none;
  gap: 9px;
  align-items: center;
  min-height: 38px;
  padding: 0 14px 0 9px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 9px;
  background: theme('colors.landing-deepest');
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.code.text');
}

.story__steps button span {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: theme('colors.landing-elevated');
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
}

.story__steps button:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.story__steps button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.story__steps button[aria-pressed="true"] span {
  background: theme('colors.accent.strong');
}

.story__steps button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.story__windows {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
  padding: 20px 22px 0;
}

.story__told {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
  align-items: center;
  min-height: 116px;
  padding: 16px 22px 20px;
}

.story__told h2 {
  margin-bottom: 3px;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.35;
}

.story__told > div > p {
  font-size: 14px;
  line-height: 1.55;
  color: theme('colors.on-dark.secondary');
}

.story__message {
  display: flex;
  gap: 11px;
  align-items: flex-start;
  padding: 11px 14px;
  border-radius: 12px;
  background: #f6f4ef;
}

.story__told .story__message p {
  min-width: 0;
  font-size: 13px;
  line-height: 1.5;
  color: #1d2321;
}

.story__message b {
  font-weight: 700;
}

.story__message small {
  margin-left: 5px;
  font-size: 12px;
  color: #5b625e;
}

.story__message u {
  overflow-wrap: anywhere;
  text-decoration-thickness: 1px;
  color: #1d4ed8;
}

.story__message.is-new {
  animation: pop 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes pop {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}

/* The heading runs over the buttons: on one line, as designed. */
@media (min-width: 1200px) {
  .teams-hero :deep(.feature-intro--row) {
    row-gap: 0;
  }

  .teams-hero :deep(.feature-intro--row > div:first-child) {
    display: contents;
  }

  .teams-hero :deep(:is(.feature-intro__name, .feature-intro__title)) {
    grid-column: 1 / -1;
  }
}

@media (max-width: 999px) {
  .story__windows {
    gap: 14px;
    padding: 14px 14px 0;
  }
}

@media (max-width: 767px) {
  .teams-hero {
    padding: var(--feature-hero-top) 0 32px;
  }

  .teams-hero__wrap {
    padding: 0 16px;
  }

  .story__steps {
    padding: 10px;
  }

  .story__steps button {
    min-height: 44px;
  }

  .story__windows {
    grid-template-columns: minmax(0, 1fr);
  }

  .story__told {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    align-content: start;
    min-height: 250px;
    padding: 14px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .story__message.is-new {
    animation: none;
  }
}
</style>
