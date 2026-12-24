<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { EVENT_TYPES } from '~/data/feed-filters-demo'
import { clock, type TeamEvent } from '~/shared/lib/feed-filters/filters'

// One event of a drawn feed. The default slot takes the place of its machine
// and level: the buttons of the running feed.
defineProps<{ event: TeamEvent, isCompact?: boolean }>()
</script>

<template>
  <li class="event-row" :class="{ 'event-row--error': event.level === 'error', 'event-row--compact': isCompact }">
    <time class="event-row__time">{{ clock(event.minute) }}</time>
    <span class="event-row__type"><FeatureIcon :name="EVENT_TYPES[event.type].icon" /><span class="sr-only">{{ EVENT_TYPES[event.type].label }}</span></span>
    <p class="event-row__text">{{ event.title }}<small>{{ event.source }}</small></p>
    <slot>
      <span class="event-row__host">{{ event.host ?? 'no machine' }}</span>
      <span class="event-row__level"><span v-if="event.level" class="ff-label" :class="`ff-label--${event.level}`">{{ event.level }}</span></span>
    </slot>
  </li>
</template>

<style scoped>
.event-row {
  --icon-size: 17px;

  display: grid;
  grid-template-columns: 66px 20px minmax(0, 1fr) auto auto;
  gap: 12px;
  align-items: center;
  min-height: 44px;
  padding: 6px 18px;
  font-size: 14.5px;
  line-height: 1.4;
  color: var(--a-text);
}

.event-row + .event-row {
  border-top: 1px solid var(--surface-2);
}

.event-row__time,
.event-row__host,
.event-row__text small {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  color: var(--a-muted);
}

.event-row__type {
  display: flex;
  color: var(--a-muted);
}

.event-row--error .event-row__text,
.event-row--error .event-row__type {
  color: var(--err);
}

.event-row__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.event-row__text small {
  margin-left: 10px;
}

.event-row--compact {
  grid-template-columns: 66px 20px minmax(0, 1fr) auto;
}

@media (max-width: 767px) {
  .event-row {
    grid-template-columns: 20px minmax(0, 1fr) auto;
    gap: 4px 10px;
    padding: 9px 14px;
  }

  .event-row__time {
    grid-row: 1;
    grid-column: 3;
  }

  .event-row__type {
    grid-row: 1;
    grid-column: 1;
  }

  .event-row__text {
    grid-row: 1;
    grid-column: 2;
    white-space: normal;
  }

  .event-row__text small {
    display: block;
    margin: 1px 0 0;
    overflow-wrap: anywhere;
  }

  .event-row__host {
    grid-row: 2;
    grid-column: 2;
  }

  .event-row__level {
    grid-row: 2;
    grid-column: 3;
  }

  .event-row--compact .event-row__time {
    display: none;
  }

  .event-row--compact .event-row__text,
  .event-row--compact .event-row__text small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
