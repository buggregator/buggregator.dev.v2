<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import CodeSample from '~/components/features/page/CodeSample.vue'
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import FeatureSwitch from '~/components/features/page/FeatureSwitch.vue'
import PluginCard from '~/components/features/plugins/PluginCard.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { RUNS } from '~/data/plugins-demo'

// The hero of /features/plugins: a run of a tool, the report it writes and the
// card the ready plugin makes of it. Without the plugin the report stays raw.
const picked = ref(RUNS[0]!.value)
const isOn = ref(true)
const run = computed(() => RUNS.find(r => r.value === picked.value)!)
</script>

<template>
  <section class="plugins-hero">
    <div class="plugins-hero__wrap">
      <FeatureIntro
        feature="plugins"
        layout="row"
        title="The tests failed. One card says which ones, and why"
        text="Turn on a ready plugin, and each run of your tests or linter stands next to your errors and logs. For your own JSON, write a short one, or ask your AI agent to."
      />
      <div class="run" data-theme="dark">
        <div class="run__bar">
          <SegmentedButtons v-model="picked" :options="RUNS" label="The tool" />
          <FeatureSwitch v-model="isOn">Plugin <code>reports</code></FeatureSwitch>
        </div>
        <div class="run__stage">
          <div class="run__side">
            <h2 class="run__name">You run</h2>
            <CodeTabs :key="run.value" :tabs="[{ id: run.value, label: run.label, code: run.command }]" label="Command" is-wrapped />
            <h2 class="run__name">{{ run.label }} writes</h2>
            <div class="run__report"><CodeSample :code="run.report" :lang="run.lang" is-wrapped /></div>
          </div>
          <div class="run__side run__side--card">
            <h2 class="run__name">You read</h2>
            <div class="run__card" aria-live="polite">
              <PluginCard v-if="isOn" :card="run.card" />
              <div v-else class="run__raw">
                <p><b>POST /reports/shop</b>HTTP dump</p>
                <CodeSample :code="run.report" :lang="run.lang" is-wrapped />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.plugins-hero {
  padding: var(--feature-hero-top) 0 72px;
  font-family: var(--font-ui);
  color: var(--text);
}

.plugins-hero__wrap {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 32px;
}

.run {
  margin-top: 28px;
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

.code-tabs + .run__name {
  margin-top: 10px;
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
}

@media (max-width: 767px) {
  .plugins-hero__wrap {
    padding: 0 16px;
  }

  .run__bar,
  .run__side {
    padding-right: 12px;
    padding-left: 12px;
  }
}
</style>
