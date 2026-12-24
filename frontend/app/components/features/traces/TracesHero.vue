<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import TraceList from './TraceList.vue'
import TraceSpanDetail from './TraceSpanDetail.vue'
import TraceWaterfall from './TraceWaterfall.vue'
import { formatDuration, logsOf, serviceColors, SOURCE_LABELS, type SpanLog, type Trace } from './trace'
import { useTraceBrowser } from './useTraceBrowser'

// The hero of /features/traces: the app's Traces page, the list on the left
// and the open trace on the right.
const props = defineProps<{ traces: Trace[], logs: SpanLog[] }>()

const { filters, shown, trace, rows, span, openTrace, openSpan, setFilters, resetFilters } = useTraceBrowser(props.traces)

const SOURCES = [{ value: 'all', label: 'All' }, { value: 'sentry', label: 'Sentry' }, { value: 'otel', label: 'OTel' }] as const
const LIMITS = [{ value: 0, label: 'Any time' }, { value: 500, label: '> 500 ms' }, { value: 2000, label: '> 2 s' }]

const longestMs = Math.max(...props.traces.map(t => t.durationMs))
const traceLogs = computed(() => logsOf(trace.value, props.logs))
const colors = computed(() => serviceColors(trace.value.spans))
const chips = computed(() => {
  const { requestMs, durationMs, spans, services, source, errorCount } = trace.value
  const isLate = durationMs > requestMs + 1
  return [
    { text: isLate ? `request ${requestMs} ms · trace ${formatDuration(durationMs)}` : `${durationMs} ms` },
    { text: `${spans.length} spans` },
    ...(errorCount ? [{ text: `${errorCount} errors`, isError: true }] : []),
    { text: `${services.length} service${services.length > 1 ? 's' : ''}` },
    { text: SOURCE_LABELS[source] },
  ]
})

const panel = ref<HTMLElement | null>(null)
const detail = ref<HTMLElement | null>(null)

// The list stands over the trace on a narrow screen: a click goes on to it.
function onOpenTrace(id: string, by: 'click' | 'key') {
  openTrace(id)
  if (by === 'click' && window.matchMedia('(max-width: 899px)').matches) panel.value?.scrollIntoView({ block: 'start' })
}

function onOpenSpan(id: string, by: 'click' | 'key') {
  openSpan(id)
  if (by === 'click' && window.matchMedia('(max-width: 639px)').matches) detail.value?.scrollIntoView({ block: 'nearest' })
}
</script>

<template>
  <section class="traces-hero">
    <div class="traces-hero__wrap">
      <FeatureIntro
        feature="traces"
        layout="row"
        title="Find the slow request, then the slow span"
        text="Every request of every service in one list, from OpenTelemetry and the Sentry SDK. Open one and see where its time went."
      />

      <div class="browser">
        <div class="browser__filters">
          <SegmentedButtons :model-value="filters.source" :options="SOURCES" label="Source" tone="app" @update:model-value="setFilters({ source: $event })" />
          <SegmentedButtons :model-value="filters.slowerThan" :options="LIMITS" label="Slower than" tone="app" @update:model-value="setFilters({ slowerThan: $event })" />
          <button type="button" class="browser__errors" :aria-pressed="filters.withErrors" @click="setFilters({ withErrors: !filters.withErrors })">With errors</button>
        </div>
        <div class="browser__body">
          <TraceList
            :traces="shown"
            :open-id="trace.id"
            :longest-ms="longestMs"
            :sort="filters.sort"
            @update:sort="setFilters({ sort: $event })"
            @open="onOpenTrace"
            @reset="resetFilters"
          />
          <div ref="panel" class="browser__trace">
            <div class="browser__head">
              <h2>{{ trace.name }}</h2>
              <p class="browser__chips"><span v-for="chip in chips" :key="chip.text" :class="{ 'browser__chip--error': chip.isError }">{{ chip.text }}</span></p>
            </div>
            <TraceWaterfall :trace="trace" :rows="rows" :colors="colors" :open-id="span.id" @open="onOpenSpan" />
            <div ref="detail" class="browser__detail">
              <TraceSpanDetail :span="span" :rows="rows" :logs="traceLogs" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.traces-hero {
  --title-width: 20em;

  padding: 108px 0 72px;
  background: radial-gradient(ellipse 60% 50% at 50% 0, rgba(51, 140, 237, 0.08), transparent 70%) theme('colors.landing-deepest');
}

.traces-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.browser {
  margin-top: 24px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: #111827;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
}

.browser__filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #374151;
  background: #1f2937;
}

.browser__errors {
  min-height: 38px;
  padding: 0 14px;
  border: 1px solid #374151;
  border-radius: 9px;
  background: #111827;
  font-size: 13px;
  font-weight: 500;
  color: #c3cad5;
}

.browser__errors:hover {
  background: #273244;
  color: #fff;
}

.browser__errors[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: #1c3354;
  font-weight: 600;
  color: #fff;
}

.browser__errors:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.browser__body {
  display: grid;
  grid-template-columns: 432px minmax(0, 1fr);
}

.browser__trace {
  display: flex;
  flex-direction: column;
  min-width: 0;
  scroll-margin-top: 72px;
  background: #141c2b;
}

.browser__head {
  padding: 14px 18px 12px;
  border-bottom: 1px solid #374151;
}

.browser__head h2 {
  margin-bottom: 8px;
  overflow-wrap: anywhere;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.3;
}

.browser__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.browser__chips span {
  padding: 1px 7px;
  border-radius: 4px;
  background: #273244;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 19px;
  color: #e5e7eb;
}

.browser__chips .browser__chip--error {
  background: #4c1d2b;
  color: #fecdd3;
}

.browser__detail {
  display: flex;
  flex: 1;
}

@media (max-width: 1199px) {
  .browser__body {
    grid-template-columns: 350px minmax(0, 1fr);
  }
}

@media (max-width: 899px) {
  .browser__body {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .traces-hero {
    padding-top: 92px;
  }

  .traces-hero__wrap {
    padding: 0 16px;
  }

  .browser__errors {
    min-height: 50px;
  }
}

@media (max-width: 639px) {
  .browser__filters {
    padding: 10px 12px;
  }

  .browser__head {
    padding: 14px 14px 12px;
  }
}
</style>
