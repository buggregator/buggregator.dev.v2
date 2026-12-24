<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import HomeWindow from '~/components/home/HomeWindow.vue'
import { FEED_FILTERS, type FeedFilter, filterFeed, type PayEvent, type StepId, stepAnchor } from '~/data/home-story'

// The feed of Buggregator: filters with counts, the events, and the slot, a
// bar that keeps its place while it is hidden.
const props = defineProps<{ events: PayEvent[], isEnded: boolean }>()
defineEmits<{ open: [step: StepId] }>()

const { t } = useI18n()
const filter = ref<FeedFilter>('all')
const shown = computed(() => filterFeed(props.events, filter.value))
const filters = computed(() => FEED_FILTERS.map(f => ({ ...f, label: f.label ?? t('home.pay.all'), count: filterFeed(props.events, f.id).length })))
</script>

<template>
  <HomeWindow class="pay-feed" address="127.0.0.1:8000">
    <template #name><i class="pay-feed__dot" aria-hidden="true" />Buggregator</template>
    <div class="pay-feed__body">
      <div class="pay-feed__filters" role="group" :aria-label="t('home.pay.show')">
        <button v-for="f in filters" :key="f.id" type="button" :aria-pressed="filter === f.id" @click="filter = f.id">
          <FeatureIcon :name="f.icon" />
          <span>{{ f.label }}</span>
          <b>{{ f.count || '' }}</b>
        </button>
      </div>
      <ol class="pay-feed__list" :aria-label="t('home.pay.events')">
        <li v-for="e in shown" :key="e.id" :class="{ 'is-new': e.after }">
          <a :href="`#${stepAnchor(e.step)}`" :class="{ 'is-answer': e.isAnswer }" @click.exact.prevent="$emit('open', e.step)">
            <time>{{ e.time }}</time>
            <span class="pay-feed__type" :class="`is-${e.type}`">{{ e.type }}</span>
            <span class="pay-feed__text">{{ e.title }}<small>{{ e.note }}</small></span>
            <FeatureIcon name="chevron-right" />
          </a>
        </li>
      </ol>
    </div>
    <div class="pay-feed__end" :class="{ 'is-shown': isEnded }"><slot /></div>
  </HomeWindow>
</template>

<style scoped>
.pay-feed {
  display: flex;
  flex-direction: column;
}

.pay-feed__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--ok);
}

.pay-feed__body {
  display: grid;
  flex: 1;
  grid-template-columns: 148px minmax(0, 1fr);
}

.pay-feed__filters {
  --icon-size: 17px;

  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px;
  border-right: 1px solid var(--app-line);
}

.pay-feed__filters button {
  position: relative;
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 38px;
  padding: 0 9px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
  color: var(--app-dim);
  white-space: nowrap;
}

.pay-feed__filters button:hover {
  color: #fff;
  background: var(--app-bar);
}

.pay-feed__filters button[aria-pressed="true"] {
  border-color: var(--accent-blue);
  color: #fff;
  background: rgba(59, 130, 246, 0.16);
}

.pay-feed__filters b {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  color: #d1d5db;
}

.pay-feed__list {
  height: 376px;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
  scrollbar-width: thin;
}

.pay-feed__list a {
  display: grid;
  grid-template-columns: 66px 74px minmax(0, 1fr) 16px;
  gap: 10px;
  align-items: center;
  min-height: 46px;
  padding: 6px 12px;
  border-bottom: 1px solid var(--app-bar);
  font-size: 14px;
  line-height: 1.35;
  color: var(--app-text);
  text-decoration: none;
}

.pay-feed__list a:hover {
  background: var(--app-bar);
}

.pay-feed__list a > :last-child {
  color: #6b7280;
}

.pay-feed__list .is-answer {
  background: rgba(74, 222, 128, 0.1);
}

.pay-feed__list time,
.pay-feed__list small {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--app-dim);
}

.pay-feed__list small {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pay-feed__type {
  justify-self: start;
  padding: 1px 6px;
  border: 1px solid currentColor;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  line-height: 17px;
}

.is-error { color: var(--err); }
.is-trace { color: #c4b5fd; }
.is-info { color: #c3c8cf; }
.is-warn,
.is-mail { color: var(--warn); }
.is-llm { color: var(--teal); }

.is-new {
  animation: land 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes land {
  from {
    opacity: 0;
    transform: translateY(-14px);
    background: rgba(96, 165, 250, 0.28);
  }
}

.pay-feed__end {
  display: flex;
  visibility: hidden;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-height: 62px;
  padding: 8px 12px;
  border-top: 1px solid var(--app-line);
  font-size: 15px;
  background: var(--app-bar);
  opacity: 0;
  transition: opacity 0.4s;
}

.pay-feed__end.is-shown {
  visibility: visible;
  opacity: 1;
}

@media (max-width: 1199px) {
  .pay-feed__body {
    grid-template-columns: 52px minmax(0, 1fr);
  }

  .pay-feed__filters button {
    justify-content: center;
    padding: 0;
  }

  .pay-feed__filters button span:not(.feature-icon) {
    position: absolute;
    overflow: hidden;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }

  .pay-feed__filters b {
    position: absolute;
    top: 1px;
    right: 3px;
    font-size: 10px;
  }
}

@media (max-width: 767px) {
  .pay-feed__body {
    grid-template-columns: minmax(0, 1fr);
  }

  .pay-feed__filters {
    flex-direction: row;
    padding: 4px 6px;
    border-right: 0;
    border-bottom: 1px solid var(--app-line);
  }

  .pay-feed__filters button {
    flex: 1;
    min-height: 44px;
  }

  .pay-feed__list {
    height: 330px;
  }

  .pay-feed__list a {
    grid-template-columns: 62px minmax(0, 1fr);
    gap: 3px 8px;
    padding: 8px 12px;
  }

  .pay-feed__text {
    grid-column: 1 / 3;
  }

  .pay-feed__list a > :last-child {
    display: none;
  }

  .pay-feed__end {
    flex-direction: column;
    align-items: stretch;
    min-height: 118px;
  }
}
</style>
