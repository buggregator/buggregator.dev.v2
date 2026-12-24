<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { seconds, type BehindEvent } from '~/shared/lib/testing/run'

// What Buggregator got while the page was shown.
defineProps<{ events: BehindEvent[], gaveUp: boolean }>()
</script>

<template>
  <div class="behind">
    <h2>Behind the page</h2>
    <ul>
      <li v-for="event in events" :key="event.icon" class="behind__event" :class="{ 'behind__event--error': event.isError }">
        <FeatureIcon :name="event.icon" />
        <span>{{ event.title }}<small>{{ event.text }}</small></span>
        <span class="behind__time">{{ seconds(event.at) }}</span>
      </li>
      <li v-if="!events.length" class="behind__empty">Nothing yet{{ gaveUp ? ', and nothing came in 15 seconds' : '' }}</li>
    </ul>
  </div>
</template>

<style scoped>
.behind {
  /* The app's own dark surfaces. */
  --app-line: var(--line);
  --app-card: var(--surface-2);
  --app-text: var(--text);
  --app-muted: var(--text-3);
}

.behind h2 {
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.2;
}

/* Room for three events, so the page does not jump during a run. */
.behind ul {
  min-height: 184px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.behind__event,
.behind__empty {
  margin-bottom: 6px;
  padding: 8px 11px;
  border: 1px solid var(--app-line);
  border-radius: 8px;
  font-size: 14px;
  line-height: 1.4;
}

.behind__event {
  --icon-size: 17px;

  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) auto;
  gap: 10px;
  align-items: center;
  background: var(--app-card);
  color: var(--app-text);
}

.behind__event small {
  display: block;
  font-size: 13px;
  color: var(--app-muted);
}

.behind__event .feature-icon,
.behind__time {
  color: var(--app-muted);
}

.behind__time {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
}

.behind__event--error {
  border-color: var(--err-line);
  background: var(--err-bg);
  color: var(--text);
}

.behind__event--error small,
.behind__event--error .feature-icon,
.behind__event--error .behind__time {
  color: var(--err);
}

.behind__empty {
  border-style: dashed;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 599px) {
  .behind ul {
    min-height: 199px;
  }
}
</style>
