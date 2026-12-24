<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import ProjectBug from './ProjectBug.vue'
import TeamAvatar from './TeamAvatar.vue'
import WindowEvent from './WindowEvent.vue'
import WindowFeed from './WindowFeed.vue'
import { addressOf, PEOPLE, type FeedEvent, type PersonId, type ProjectChoice, type Screen } from './story'
import { TEAM_ICONS } from './team-icons'

// One person and their browser window. A light window is on purpose: it is the
// app's own light theme.
const props = defineProps<{
  person: PersonId
  screen: Screen
  feed: FeedEvent[]
  freshIds: ReadonlySet<string>
  isLight: boolean
  isSharing?: boolean
}>()
const project = defineModel<ProjectChoice>('project', { required: true })
const emit = defineEmits<{ theme: [] }>()

const who = computed(() => PEOPLE[props.person])
const isInside = computed(() => props.screen === 'feed' || props.screen === 'event')
</script>

<template>
  <div class="team-window" :class="{ 'team-window--light': isLight }">
    <p class="team-window__who">
      <TeamAvatar :initials="who.initials" :color="who.color" />{{ who.name }}<span>{{ who.about }}</span>
      <button v-if="isInside" type="button" :aria-label="`${isLight ? 'Dark' : 'Light'} theme for ${who.name}`" @click="emit('theme')">
        <FeatureIcon :svg="TEAM_ICONS[isLight ? 'moon' : 'sun']" />
      </button>
    </p>
    <div class="team-window__frame">
      <p class="team-window__address"><i /><i /><i /><span>{{ addressOf(screen) }}</span></p>
      <div v-if="isInside" class="team-window__app">
        <div class="team-window__rail" aria-hidden="true">
          <FeatureIcon name="bug" />
          <ProjectBug :project-key="project === 'all' ? '*' : project" :is-light="isLight" />
          <FeatureIcon name="search" class="team-window__wide" />
          <FeatureIcon name="events" />
          <FeatureIcon name="alert" />
          <FeatureIcon name="trace" class="team-window__wide" />
          <TeamAvatar :initials="who.initials" :color="who.color" />
        </div>
        <WindowFeed v-if="screen === 'feed'" v-model:project="project" :feed="feed" :fresh-ids="freshIds" :person="who.name" :is-light="isLight" />
        <WindowEvent v-else :is-sharing="isSharing" />
      </div>
      <div v-else-if="screen === 'signIn'" class="team-window__notice">
        <p class="team-window__title">Welcome back</p>
        <p>Sign in to continue to your dashboard</p>
        <span class="team-window__sso"><FeatureIcon :svg="TEAM_ICONS.lock" />Continue with SSO</span>
      </div>
      <div v-else class="team-window__notice">
        <span class="team-window__no"><FeatureIcon name="times" /></span>
        <p class="team-window__title">Access denied</p>
        <p><code>eve@mail.example</code> is not allowed to sign in to this Buggregator. Ask its administrator to add you, or sign in with another account.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.team-window {
  --w-ground: #111827;
  --w-bar: #1f2937;
  --w-line: #374151;
  --w-text: #f9fafb;
  --w-muted: #9ca3af;
  --w-link: #93c5fd;
  --w-error: theme('colors.err.DEFAULT');
  --w-error-bg: #4c1522;
  --w-error-text: #fecdd3;

  min-width: 0;
}

.team-window--light {
  --w-ground: #fff;
  --w-bar: #f3f4f6;
  --w-line: #d1d5db;
  --w-text: #111827;
  --w-muted: #4b5563;
  --w-link: #1d4ed8;
  --w-error: #be123c;
  --w-error-bg: #ffe4e6;
  --w-error-text: #9f1239;
}

.team-window__who {
  display: flex;
  gap: 10px;
  align-items: center;
  min-height: 32px;
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 600;
}

.team-window__who > span:not(.team-avatar) {
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

.team-window__who button {
  --icon-size: 17px;

  display: grid;
  place-items: center;
  width: 36px;
  height: 32px;
  margin-left: auto;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  color: theme('colors.code.text');
}

.team-window__who button:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.team-window__who button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.team-window__frame {
  display: flex;
  overflow: hidden;
  flex-direction: column;
  height: 392px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 11px;
  background: var(--w-ground);
  color: var(--w-text);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
}

.team-window--light .team-window__frame {
  border-color: #cbd5e1;
}

.team-window__address {
  display: flex;
  flex: none;
  gap: 6px;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  overflow: hidden;
  border-bottom: 1px solid var(--w-line);
  background: var(--w-bar);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  white-space: nowrap;
  color: var(--w-muted);
}

.team-window__address i {
  flex: none;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--w-line);
}

.team-window__address span {
  margin-left: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.team-window__app {
  display: grid;
  flex: 1;
  grid-template-columns: 44px minmax(0, 1fr);
  min-height: 0;
}

.team-window__rail {
  --icon-size: 17px;
  --avatar-size: 26px;

  display: flex;
  flex-direction: column;
  gap: 13px;
  align-items: center;
  padding: 11px 0;
  border-right: 1px solid var(--w-line);
  background: var(--w-bar);
  color: var(--w-muted);
}

.team-window__rail .team-avatar {
  margin-top: auto;
}

.team-window__notice {
  display: grid;
  flex: 1;
  gap: 10px;
  place-content: center;
  justify-items: center;
  padding: 20px;
  text-align: center;
}

.team-window__notice p {
  max-width: 25em;
  font-size: 14px;
  line-height: 1.5;
  color: var(--w-muted);
}

.team-window__notice .team-window__title {
  font-size: 22px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--w-text);
}

.team-window__notice code {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  color: #fda4af;
}

.team-window__sso {
  --icon-size: 17px;

  display: flex;
  gap: 9px;
  align-items: center;
  min-height: 42px;
  margin-top: 8px;
  padding: 0 26px;
  border-radius: 8px;
  background: #fff;
  font-size: 14px;
  font-weight: 500;
  color: #111827;
}

.team-window__no {
  --icon-size: 20px;

  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #4c1522;
  color: #fecdd3;
}

@media (max-width: 999px) {
  .team-window__frame {
    height: 370px;
  }
}

/* One height for all steps: the page under the story stays where it is. */
@media (max-width: 767px) {
  .team-window__frame {
    height: 318px;
  }

  .team-window__who button {
    width: 44px;
    height: 44px;
  }

  .team-window__who {
    min-height: 44px;
  }

  .team-window__rail {
    gap: 11px;
  }

  .team-window__wide {
    display: none;
  }
}
</style>
