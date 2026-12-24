<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import EventRow from '~/components/features/feed-filters/EventRow.vue'
import RowActions from '~/components/features/feed-filters/RowActions.vue'
import { FEED_ICONS } from '~/components/features/feed-filters/icons'
import { useLiveFeed } from '~/components/features/feed-filters/useLiveFeed'

// A feed that runs: pause it, keep an event on top, favorites, Clear.
const ROWS = 8
const root = ref<HTMLElement | null>(null)
const isHovered = ref(false)
const isFocused = ref(false)
const isHeld = computed(() => isHovered.value || isFocused.value)
const { feed, message, pause, clearFeed, favorite, keepOnTop } = useLiveFeed(root, isHeld)

// The row moves to the other list and the focus goes with it; a released one
// may be below the rows in sight: then to the first button.
async function moveRow(id: number) {
  keepOnTop(id)
  await nextTick()
  const button = root.value?.querySelector<HTMLElement>(`[data-keep="${id}"]`) ?? root.value?.querySelector('button')
  button?.focus({ preventScroll: true })
}
</script>

<template>
  <div ref="root" class="live-feed">
    <div class="live-feed__bar">
      <button type="button" class="live-feed__button" :class="{ 'live-feed__button--paused': feed.isPaused }" @click="pause">
        <template v-if="feed.isPaused"><FeatureIcon name="play" />Paused · {{ feed.waiting.length }} new · Resume <kbd>P</kbd></template>
        <template v-else><FeatureIcon :svg="FEED_ICONS.pause" />Live<span class="sr-only">, pause it</span> <kbd>P</kbd></template>
      </button>
      <button type="button" class="live-feed__button" @click="clearFeed"><FeatureIcon :svg="FEED_ICONS.trash" />Clear</button>
      <p class="live-feed__message" aria-live="polite">{{ message }}</p>
    </div>
    <div v-if="feed.onTop.length" class="live-feed__top">
      <h3>Kept on top</h3>
      <ul class="ff-feed">
        <EventRow v-for="event in feed.onTop" :key="event.id" :event="event" is-compact>
          <RowActions :id="event.id" is-on-top :is-favorite="feed.favorites.includes(event.id)" @keep="moveRow" @favorite="favorite" />
        </EventRow>
      </ul>
    </div>
    <!-- A click leaves the focus on its button: only a focus one sees holds the feed. -->
    <!-- The rows are keyed by place: new events change their texts, nothing jumps. -->
    <ul
      class="ff-feed live-feed__list"
      @pointerenter="isHovered = $event.pointerType === 'mouse'"
      @pointerleave="isHovered = false"
      @focusin="isFocused = ($event.target as HTMLElement).matches(':focus-visible')"
      @focusout="isFocused = false"
    >
      <EventRow v-for="(event, place) in feed.events.slice(0, ROWS)" :key="place" :event="event" is-compact>
        <RowActions :id="event.id" :is-favorite="feed.favorites.includes(event.id)" @keep="moveRow" @favorite="favorite" />
      </EventRow>
      <li v-if="!feed.events.length" class="ff-feed__empty">Empty. New events appear here.</li>
    </ul>
  </div>
</template>

<style scoped>
.live-feed {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--a-bg);
}

.live-feed__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid var(--a-line);
  background: var(--a-card);
}

.live-feed__button {
  --icon-size: 17px;

  display: inline-flex;
  gap: 8px;
  align-items: center;
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid var(--a-control);
  border-radius: 8px;
  background: var(--a-bg);
  font-size: 14.5px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--text);
}

.live-feed__button:hover {
  background: var(--a-hover);
}

.live-feed__button--paused,
.live-feed__button--paused:hover {
  border-color: theme('colors.warn.DEFAULT');
  background: var(--warn-bg);
  color: var(--warn);
}

.live-feed__message {
  margin-left: 6px;
  font-size: 14.5px;
  color: var(--a-muted);
}

.live-feed__top {
  border-bottom: 1px solid var(--info-line);
  background: var(--info-bg);
}

.live-feed__top h3 {
  padding: 9px 18px 5px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.6;
  color: var(--info);
}

.live-feed__list {
  height: 399px;
  overflow: hidden;
}

/* Five rows and a line for the message: the feed keeps its height. */
@media (max-width: 767px) {
  .live-feed__message {
    flex-basis: 100%;
    min-height: 42px;
    margin: 0;
  }

  .live-feed__list {
    height: 314px;
  }

  .live-feed__list > :nth-child(n + 6) {
    display: none;
  }
}
</style>
