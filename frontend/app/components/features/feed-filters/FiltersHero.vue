<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import EventRow from '~/components/features/feed-filters/EventRow.vue'
import FilterLine from '~/components/features/feed-filters/FilterLine.vue'
import MachineLines from '~/components/features/feed-filters/MachineLines.vue'
import { useCountTo } from '~/components/features/feed-filters/useCountTo'
import { PRESETS, SERVER_ADDRESS, TEAM_EVENTS } from '~/data/feed-filters-demo'
import { matches, parseQuery, search, toQuery, type FeedFilter } from '~/shared/lib/feed-filters/filters'

// The hero of /features/feed-filters: an hour of the team's events, the
// filter line of the app over them, and the address that changes with it.
const ROWS = 7
const PHONE_ROWS = 5

const filters = ref<FeedFilter[]>([])
const text = ref('')
const query = computed(() => toQuery(filters.value))
const shown = computed(() => search(TEAM_EVENTS.filter(e => matches(e, filters.value)), text.value))
const count = useCountTo(() => shown.value.length)
const pickedMachines = computed(() => filters.value.filter(f => f.key === 'host' && !f.not).map(f => f.value))

function show(preset: string) {
  filters.value = parseQuery(preset).filters
  text.value = ''
}

function pickMachine(value: string) {
  const isPicked = pickedMachines.value.includes(value)
  filters.value = filters.value.filter(f => f.key !== 'host')
  if (!isPicked) filters.value.push({ key: 'host', value, not: false })
}

// Everyone's events for a second, then only Ada's: unless the visitor was faster.
let intro: ReturnType<typeof setTimeout> | undefined
const stopIntro = () => clearTimeout(intro)
onMounted(() => {
  const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (isCalm) show(PRESETS[1]!.query)
  else intro = setTimeout(() => show(PRESETS[1]!.query), 1100)
})
onUnmounted(stopIntro)
</script>

<template>
  <section class="filters-hero">
    <div class="filters-hero__wrap">
      <FeatureIntro
        feature="feedFilters"
        layout="row"
        title="One server for the team, and only your events in the feed"
        text="Three laptops, a staging server and the CI send to the same Buggregator. Pick yours, and the other 406 events are out of the way. They are not gone: your colleagues still see theirs."
      />

      <div class="filters-hero__stage" @pointerdown="stopIntro" @focusin="stopIntro">
        <div class="filters-hero__hour">
          <div class="filters-hero__top">
            <div class="ff-choices" role="group" aria-label="Try a filter">
              <button v-for="preset in PRESETS" :key="preset.label" type="button" :aria-pressed="!text && query === preset.query" @click="show(preset.query)">{{ preset.label }}</button>
            </div>
            <p class="filters-hero__count" aria-hidden="true"><b>{{ count }}</b> of {{ TEAM_EVENTS.length }} events</p>
            <p class="sr-only" aria-live="polite">{{ shown.length }} of {{ TEAM_EVENTS.length }} events</p>
          </div>
          <MachineLines :events="TEAM_EVENTS" :shown="shown" :picked="pickedMachines" @pick="pickMachine" />
          <p class="filters-hero__note">A drawing of one hour: a line is a machine, a stroke is an event. In the app you see the list below.</p>
        </div>

        <div class="filters-hero__app">
          <div class="filters-hero__address"><i /><i /><i /><span>{{ SERVER_ADDRESS }}/<b v-if="query">?{{ query }}</b></span></div>
          <FilterLine v-model:filters="filters" v-model:text="text" :events="TEAM_EVENTS" />
          <ul class="ff-feed filters-hero__feed">
            <EventRow v-for="event in shown.slice(0, ROWS)" :key="event.id" :event="event" />
            <li v-if="!shown.length" class="ff-feed__empty">No event has all of this.</li>
          </ul>
          <p v-if="shown.length > PHONE_ROWS" class="filters-hero__more filters-hero__more--phone">{{ shown.length - PHONE_ROWS }} more below</p>
          <p v-if="shown.length > ROWS" class="filters-hero__more filters-hero__more--wide">{{ shown.length - ROWS }} more below</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.filters-hero {
  --title-width: 17em;

  padding: 108px 0 72px;
  background: radial-gradient(ellipse 60% 45% at 50% 50%, rgba(96, 165, 250, 0.06), transparent 70%) theme('colors.landing-deepest');
}

.filters-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.filters-hero__stage {
  margin-top: 24px;
}

.filters-hero__hour {
  padding: 0 0 18px;
}

.filters-hero__top {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.filters-hero__count {
  font-size: 15px;
  color: #aab2bf;
}

.filters-hero__count b {
  margin-right: 5px;
  font-size: 26px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  color: #fff;
}

.filters-hero__note {
  margin-top: 8px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

/* The lists of values reach over its edge: no `overflow: hidden`. */
.filters-hero__app {
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--a-bg);
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.35);
}

.filters-hero__address {
  display: flex;
  gap: 7px;
  align-items: center;
  padding: 10px 16px;
  border-bottom: 1px solid var(--a-line);
  border-radius: 14px 14px 0 0;
  background: #161b22;
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-variant-ligatures: none;
  color: var(--a-muted);
}

.filters-hero__address i {
  flex: none;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: theme('colors.landing-border-hover');
}

.filters-hero__address span {
  margin-left: 10px;
  overflow-wrap: anywhere;
}

.filters-hero__address b {
  font-weight: 500;
  color: #fcd34d;
}

/* The place of seven rows stays when fewer are found. */
.filters-hero__feed {
  min-height: 314px;
}

.filters-hero__more {
  padding: 12px 18px;
  border-top: 1px solid var(--a-line);
  font-size: 14px;
  color: var(--a-muted);
}

@media (min-width: 768px) {
  .filters-hero__more--phone {
    display: none;
  }
}

@media (max-width: 767px) {
  .filters-hero {
    padding-top: 92px;
  }

  .filters-hero__wrap {
    padding: 0 16px;
  }

  .filters-hero__feed {
    min-height: 0;
  }

  .filters-hero__feed > :nth-child(n + 6),
  .filters-hero__more--wide {
    display: none;
  }
}
</style>
