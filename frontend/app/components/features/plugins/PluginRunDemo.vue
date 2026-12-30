<script lang="ts">
export type RunDemoWords = {
  // The name of the tool buttons, for a screen reader.
  label: string
  // Before the name of the plugin, on the switch.
  plugin: string
  run: string
  writes: (tool: string) => string
  read: string
  // What the report is without the plugin.
  raw: string
  copy?: CopyWords
}

const ENGLISH: RunDemoWords = {
  label: 'The tool',
  plugin: 'Plugin',
  run: 'You run',
  writes: tool => `${tool} writes`,
  read: 'You read',
  raw: 'HTTP dump',
}
</script>

<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import CodeTabs, { type CopyWords } from '~/components/features/page/CodeTabs.vue'
import FeatureSwitch from '~/components/features/page/FeatureSwitch.vue'
import PluginCard from '~/components/features/plugins/PluginCard.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { RUNS } from '~/data/plugins-demo'

// A run of a tool, the report it writes and the card the ready plugin makes of
// it. Without the plugin the report stays raw. On /features/plugins and, with
// words in three languages, on the home page.
const props = withDefaults(defineProps<{
  words?: RunDemoWords
  // The level of its three titles: `h3` under a section's own title.
  heading?: 'h2' | 'h3'
  // Between other sections: as tall in every state, and on a phone without the
  // report, which the switch shows too.
  isSteady?: boolean
}>(), { words: () => ENGLISH, heading: 'h2' })

const picked = ref(RUNS[0]!.value)
const isOn = ref(true)
const run = computed(() => RUNS.find(r => r.value === picked.value)!)
// A steady box holds every state in one cell; all but one are invisible.
const runs = computed(() => (props.isSteady ? RUNS : [run.value]))
const states = computed(() => (props.isSteady ? [true, false] : [isOn.value]).flatMap(on => runs.value.map(r => ({ run: r, on, isShown: r === run.value && on === isOn.value }))))
</script>

<template>
  <div class="run" :class="{ 'run--steady': isSteady }" data-theme="dark">
    <div class="run__bar">
      <SegmentedButtons v-model="picked" :options="RUNS" :label="words.label" />
      <FeatureSwitch v-model="isOn">{{ words.plugin }} <code>reports</code></FeatureSwitch>
    </div>
    <div class="run__stage">
      <div class="run__side">
        <div v-for="r in runs" :key="r.value" class="run__state" :class="{ 'is-away': r !== run }">
          <component :is="heading" class="run__name">{{ words.run }}</component>
          <CodeTabs :tabs="[{ id: r.value, label: r.label, code: r.command }]" :label="words.run" :copy-words="words.copy" is-wrapped />
          <div class="run__writes">
            <component :is="heading" class="run__name">{{ words.writes(r.label) }}</component>
            <div class="run__report"><CodeSample :code="r.report" :lang="r.lang" is-wrapped /></div>
          </div>
        </div>
      </div>
      <div class="run__side run__side--card">
        <component :is="heading" class="run__name">{{ words.read }}</component>
        <div class="run__card" aria-live="polite">
          <div v-for="state in states" :key="`${state.run.value}-${state.on}`" class="run__state" :class="{ 'is-away': !state.isShown }">
            <PluginCard v-if="state.on" :card="state.run.card" />
            <div v-else class="run__raw">
              <p><b>POST /reports/shop</b>{{ words.raw }}</p>
              <CodeSample :code="state.run.report" :lang="state.run.lang" is-wrapped />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.run {
  overflow: hidden;
  border-radius: 14px;
  background: var(--bg-soft);
  box-shadow: 0 0 0 1px var(--line), var(--shadow-window);
  color: var(--text);
}

.run__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}

.run__bar code {
  font-family: var(--font-mono);
  font-size: 0.92em;
}

.run__stage {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
}

.run__side {
  display: grid;
  gap: 10px;
  align-content: start;
  min-width: 0;
  padding: 18px 16px 20px;
}

.run__side--card {
  border-left: 1px solid var(--line);
}

.run__name {
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.4;
  color: var(--text-2);
}

.run__state,
.run__writes {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 10px;
  align-content: start;
  min-width: 0;
}

.run__writes {
  margin-top: 10px;
}

.run--steady .run__card,
.run--steady .run__side:not(.run__side--card) {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.run--steady .run__state {
  grid-area: 1 / 1;
}

.is-away {
  visibility: hidden;
}

.run__report,
.run__raw {
  overflow: hidden;
  border-radius: 12px;
  background: var(--code-bg);
  box-shadow: inset 0 0 0 1px var(--line);
}

.run :deep(.code-sample) {
  font-size: 13px;
}

/* The tallest of the cards: the page under it stands still. */
.run__card {
  min-height: 640px;
}

.run__raw p {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
  color: var(--text-2);
}

.run__raw b {
  font-family: var(--font-mono);
  font-weight: 500;
  overflow-wrap: anywhere;
  color: var(--text);
}

@media (max-width: 899px) {
  .run__stage {
    grid-template-columns: minmax(0, 1fr);
  }

  /* On a phone the card comes first, then what it is made of. */
  .run__side--card {
    order: -1;
    border-bottom: 1px solid var(--line);
    border-left: 0;
  }

  .run__card {
    min-height: 0;
  }

  .run--steady .run__writes {
    display: none;
  }
}

@media (max-width: 767px) {
  .run__bar,
  .run__side {
    padding-right: 12px;
    padding-left: 12px;
  }
}
</style>
