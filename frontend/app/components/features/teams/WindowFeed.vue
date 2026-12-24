<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import ProjectBug from './ProjectBug.vue'
import { inProject, PROJECTS, type FeedEvent, type ProjectChoice } from './story'

// The feed in one person's window: their project, everybody's events.
const props = defineProps<{
  feed: FeedEvent[]
  // Events that have just come in.
  freshIds: ReadonlySet<string>
  person: string
  isLight: boolean
}>()
const project = defineModel<ProjectChoice>('project', { required: true })

const shown = computed(() => inProject(props.feed, project.value))
</script>

<template>
  <div class="window-feed">
    <div class="window-feed__projects" role="group" :aria-label="`Project on the screen of ${person}`">
      <button v-for="p in PROJECTS" :key="p.key" type="button" :aria-pressed="project === p.key" @click="project = p.key">
        <ProjectBug :project-key="p.key === 'all' ? '*' : p.key" :is-light="isLight" />{{ p.label }}
      </button>
    </div>
    <ul>
      <li v-for="event in shown" :key="event.id" :class="{ 'is-error': event.icon === 'sentry', 'is-fresh': freshIds.has(event.id) }">
        <FeatureIcon :name="event.icon" />
        <div><b>{{ event.title }}</b><small>{{ event.text }}</small></div>
        <span class="window-feed__at"><ProjectBug :project-key="event.project" :is-light="isLight" />{{ event.at }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.window-feed {
  --bug-size: 16px;

  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.window-feed__projects {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--w-line);
}

.window-feed__projects button {
  display: flex;
  gap: 6px;
  align-items: center;
  min-height: 28px;
  padding: 0 9px 0 5px;
  border: 1px solid var(--w-line);
  border-radius: 7px;
  font-size: 12px;
  font-weight: 500;
  color: var(--w-text);
}

.window-feed__projects button:hover {
  background: var(--w-bar);
}

.window-feed__projects button[aria-pressed="true"] {
  border-color: var(--w-link);
  background: var(--w-bar);
  box-shadow: inset 0 0 0 1px var(--w-link);
}

.window-feed__projects button:focus-visible {
  outline: 2px solid var(--w-link);
  outline-offset: 3px;
}

.window-feed ul {
  flex: 1;
  margin: 0;
  padding: 0;
  overflow: hidden;
  list-style: none;
}

.window-feed li {
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr) auto;
  gap: 10px;
  align-items: start;
  padding: 9px 14px;
  border-bottom: 1px solid var(--w-line);
  font-size: 13px;
  line-height: 1.4;
}

.window-feed li > .feature-icon {
  margin-top: 1px;
  color: var(--w-muted);
}

.window-feed li.is-error > .feature-icon {
  color: var(--w-error);
}

.window-feed li b,
.window-feed li small {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.window-feed li b {
  font-weight: 600;
}

.window-feed li small {
  font-size: 12px;
  color: var(--w-muted);
}

.window-feed__at {
  display: flex;
  gap: 6px;
  align-items: center;
  font-size: 12px;
  color: var(--w-muted);
}

.window-feed li.is-fresh {
  animation: drop 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes drop {
  from {
    opacity: 0;
    transform: translateY(-22px);
    background: var(--action);
  }
}

@media (max-width: 999px) {
  .window-feed__projects button {
    padding: 0 7px 0 4px;
  }
}

@media (max-width: 767px) {
  .window-feed__projects button {
    min-height: 44px;
  }

  .window-feed li:nth-child(n+4) {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .window-feed li.is-fresh {
    animation: none;
  }
}
</style>
