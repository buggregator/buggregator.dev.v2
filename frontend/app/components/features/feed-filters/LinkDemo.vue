<script setup lang="ts">
import EventRow from '~/components/features/feed-filters/EventRow.vue'
import { FILTER_LABELS, LINK_EXAMPLES, SERVER_ADDRESS, TEAM_EVENTS, valueLabel } from '~/data/feed-filters-demo'
import { matches, parseQuery } from '~/shared/lib/feed-filters/filters'

// An address with filters, and the feed the one who opens it sees.
const ROWS = 6
const address = ref(LINK_EXAMPLES[0]!.query)
const link = computed(() => parseQuery(address.value))
const events = computed(() => TEAM_EVENTS.filter(e => matches(e, link.value.filters)))
</script>

<template>
  <div class="link-demo">
    <div>
      <h3>You copy</h3>
      <label class="link-demo__address">
        <span class="sr-only">Address with filters</span><span aria-hidden="true">{{ SERVER_ADDRESS }}/</span>
        <input v-model="address" spellcheck="false" autocomplete="off" autocapitalize="off">
      </label>
      <div class="ff-choices" role="group" aria-label="Examples">
        <button v-for="example in LINK_EXAMPLES" :key="example.label" type="button" :aria-pressed="address === example.query" @click="address = example.query">{{ example.label }}</button>
      </div>
      <p class="link-demo__note">The search text and the period stay with you. They are not part of the link.</p>
    </div>
    <div>
      <h3>Your colleague sees</h3>
      <div class="link-demo__feed">
        <div class="link-demo__filters" aria-live="polite">
          <span v-for="filter in link.filters" :key="`${filter.not}${filter.key}${filter.value}`" class="link-demo__filter">
            {{ FILTER_LABELS[filter.key] }} <i v-if="filter.not">not</i> <b>{{ valueLabel(filter.key, filter.value) }}</b>
          </span>
          <span v-if="!link.filters.length">No filter</span>
          <span v-for="(param, i) in link.unknown" :key="i" class="link-demo__filter link-demo__filter--unknown">{{ param }}: no such filter</span>
          <b class="link-demo__count">{{ events.length }} {{ events.length === 1 ? 'event' : 'events' }}</b>
        </div>
        <ul class="ff-feed">
          <EventRow v-for="event in events.slice(0, ROWS)" :key="event.id" :event="event" />
          <li v-if="!events.length" class="ff-feed__empty">No event has all of this.</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.link-demo {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
  gap: 32px;
  align-items: start;
}

.link-demo h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.link-demo__address {
  display: flex;
  align-items: center;
  min-height: 54px;
  padding: 0 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 11px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-variant-ligatures: none;
  color: theme('colors.on-dark.secondary');
}

.link-demo__address:focus-within {
  border-color: transparent;
  outline: 3px solid var(--focus);
}

.link-demo__address input {
  flex: 1;
  min-width: 0;
  height: 50px;
  outline: 0;
  background: none;
  color: var(--accent-text);
}

.link-demo .ff-choices {
  margin: 14px 0;
}

.link-demo__note {
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.link-demo__feed {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--a-bg);
}

.link-demo__feed .ff-feed {
  min-height: 269px;
}

.link-demo__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  min-height: 52px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--a-line);
  background: var(--a-card);
  font-size: 14px;
  color: var(--a-muted);
}

.link-demo__filter {
  padding: 4px 10px;
  overflow-wrap: anywhere;
  border: 1px solid var(--a-on-line);
  border-radius: 6px;
  background: var(--a-on);
}

.link-demo__filter i {
  font-style: normal;
  color: var(--a-not);
}

.link-demo__filter--unknown {
  border-color: var(--warn-line);
  background: var(--warn-bg);
  color: var(--warn);
}

.link-demo__filters b {
  font-weight: 600;
  color: var(--text);
}

.link-demo__count {
  margin-left: auto;
}

@media (max-width: 899px) {
  .link-demo {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .link-demo__address {
    font-size: 13px;
  }

  /* 16 px, or iOS zooms in. */
  .link-demo__address input {
    font-size: 16px;
  }
}
</style>
