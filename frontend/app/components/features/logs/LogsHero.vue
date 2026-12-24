<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import { focusSibling } from '~/components/features/page/row-keys'
import LogChart from './LogChart.vue'
import LogFilters from './LogFilters.vue'
import LogRow from './LogRow.vue'
import { linesPerMinute, minutesOf, type LogLine } from './log-stream'
import { useLogStream } from './useLogStream'

// The hero of /features/logs: the app's Logs screen, its search and filters
// work as in the app.
const props = defineProps<{ lines: LogLine[] }>()

const { filters, shown, terms, sourceCounts, levelCounts, told, isFiltered, openLine, setSearch, toggleLevel, toggleLine, reset } = useLogStream(props.lines)
const minutes = minutesOf(props.lines)
const bars = computed(() => linesPerMinute(minutes, shown.value))

const bar = ref<InstanceType<typeof LogFilters> | null>(null)
const list = ref<HTMLElement | null>(null)

function trySearch(search: string) {
  reset({ search })
  list.value?.scrollTo({ top: 0 })
}

// The button that was pressed goes away with these three: the focus goes on.
function clearSearch() {
  setSearch('')
  bar.value?.focus()
}

function showAll() {
  reset()
  bar.value?.focus()
}

async function openRequest(traceId: string) {
  reset({ traceId })
  await nextTick()
  list.value?.scrollTo({ top: 0 })
  list.value?.querySelector<HTMLElement>('.log-row')?.focus({ preventScroll: true })
}
</script>

<template>
  <section class="logs-hero">
    <div class="logs-hero__wrap">
      <FeatureIntro
        feature="logs"
        layout="row"
        title="Every log of every service, in one stream"
        text="Monolog, Sentry and OpenTelemetry in one list, by time. Search it, filter it, and open all lines of one request."
      />

      <div class="stream">
        <LogFilters
          ref="bar"
          :filters="filters"
          :source-counts="sourceCounts"
          :level-counts="levelCounts"
          @search="setSearch"
          @source="filters.source = $event"
          @level="toggleLevel"
          @try="trySearch"
          @clear="clearSearch"
        />
        <LogChart :bars="bars" />
        <div v-show="told" class="stream__told">
          <p aria-live="polite">
            <template v-if="told"><strong>{{ told.strong }}</strong>{{ told.text }}<button v-if="told.suggest" type="button" @click="trySearch(told.suggest)">{{ told.suggest }}</button></template>
          </p>
          <button v-if="isFiltered" type="button" class="stream__all" @click="showAll">Show all {{ lines.length }} lines</button>
        </div>
        <ul v-if="shown.length" ref="list" class="stream__rows" aria-label="Log lines, newest first" @keydown="focusSibling($event, '.log-row')">
          <LogRow
            v-for="line in shown"
            :key="`${line.at} ${line.body}`"
            :line="line"
            :terms="terms"
            :is-open="line === openLine"
            :can-open-request="!filters.traceId"
            @toggle="toggleLine(line)"
            @request="openRequest(line.traceId)"
          />
        </ul>
        <div v-else class="stream__none">
          <p role="status">{{ filters.search ? 'No line has all of these words.' : 'No line matches these filters.' }}</p>
          <button type="button" @click="showAll">Show all {{ lines.length }} lines</button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.logs-hero {
  --title-width: 24em;

  padding: 108px 0 72px;
  background: radial-gradient(ellipse 60% 50% at 50% 0, rgba(51, 140, 237, 0.08), transparent 70%) theme('colors.landing-deepest');
}

.logs-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.stream {
  margin-top: 24px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: #111827;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
}

.stream__told {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 14px;
  align-items: center;
  justify-content: space-between;
  min-height: 44px;
  padding: 9px 16px;
  border-bottom: 1px solid #374151;
  background: #141c2b;
  font-size: 15px;
  line-height: 1.6;
  color: #e5e7eb;
}

.stream__told strong {
  font-weight: 600;
  color: #fff;
}

.stream__told button {
  min-height: 26px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 3px;
  color: #93c5fd;
}

.stream__told button:hover {
  color: #fff;
}

.stream__rows,
.stream__none {
  height: 396px;
}

.stream__rows {
  margin: 0;
  padding: 0;
  overflow: auto;
  overscroll-behavior: contain;
  list-style: none;
}

.stream__none {
  padding: 70px 20px;
  font-size: 15px;
  text-align: center;
  color: #c3cad5;
}

.stream__none button {
  min-height: 44px;
  margin-top: 14px;
  padding: 0 20px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  color: #fff;
}

.stream__none button:hover {
  background: theme('colors.landing-elevated');
}

.stream :is(.stream__told, .stream__none) button:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

@media (max-width: 767px) {
  .logs-hero {
    padding-top: 92px;
  }

  .logs-hero__wrap {
    padding: 0 16px;
  }

  .stream__told button {
    min-height: 44px;
  }
}

@media (max-width: 639px) {
  .stream__told {
    min-height: 64px;
    padding: 9px 12px;
  }

  .stream__rows,
  .stream__none {
    height: 440px;
  }
}
</style>
