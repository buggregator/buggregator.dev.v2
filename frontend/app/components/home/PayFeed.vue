<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import HomeWindow from '~/components/home/HomeWindow.vue'
import { FEED_FILTERS, type FeedFilter, filterFeed, type PayEvent, type StepId, stepAnchor } from '~/data/home-story'

// The feed of Buggregator: filters with counts and the events.
const props = defineProps<{ events: PayEvent[] }>()
defineEmits<{ open: [step: StepId] }>()

const { t } = useI18n()
const filter = ref<FeedFilter>('all')
const shown = computed(() => filterFeed(props.events, filter.value))
const filters = computed(() => FEED_FILTERS.map(f => ({ ...f, label: f.label ?? t('home.pay.all'), count: filterFeed(props.events, f.id).length })))
</script>

<template>
  <HomeWindow class="up" address="127.0.0.1:8000">
    <template #name>Buggregator</template>
    <div class="feed">
      <div class="side" role="group" :aria-label="t('home.pay.show')">
        <button v-for="f in filters" :key="f.id" type="button" :aria-pressed="filter === f.id" @click="filter = f.id">
          <FeatureIcon :name="f.icon" class="side__icon" />
          <span>{{ f.label }}</span>
          <i>{{ f.count || '' }}</i>
        </button>
      </div>
      <ol class="events" :aria-label="t('home.pay.events')">
        <li v-for="e in shown" :key="e.id" :class="{ 'in-now': e.after }">
          <a :href="`#${stepAnchor(e.step)}`" :class="{ hit: e.isAnswer }" @click.exact.prevent="$emit('open', e.step)">
            <time>{{ e.time }}</time>
            <span class="kind" :class="e.type">{{ e.type }}</span>
            <span class="what">{{ e.title }}<small>{{ e.note }}</small></span>
            <FeatureIcon name="chevron-right" class="events__more" />
          </a>
        </li>
      </ol>
    </div>
  </HomeWindow>
</template>

<style scoped>
.side__icon {
  --icon-size: 20px;
}

.events__more {
  color: var(--text-3);
}

@container (max-width: 760px) {
  .events__more {
    display: none;
  }
}
</style>
