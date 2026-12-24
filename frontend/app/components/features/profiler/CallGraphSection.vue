<script setup lang="ts">
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { outlineIcon } from '~/data/feature-icons'
import CallGraphBoxes from './CallGraphBoxes.vue'
import { formatMs, hottestPath, pathTo, type CallGraph } from './profile'

// The call graph of the slow run, with the chosen path as a list beside it.
// The hottest path is shown at the start.
const props = defineProps<{ graph: CallGraph }>()

const BOLT = outlineIcon('M13 3v7h6l-8 11v-7h-6z')
const hottest = hottestPath(props.graph)
const path = ref(hottest)
const isHottest = computed(() => path.value.join() === hottest.join())
const steps = computed(() => path.value.map(id => props.graph.nodes.find(n => n.id === id)!))

function choose(id: number) {
  path.value = path.value.at(-1) === id ? [] : pathTo(props.graph, id)
}
</script>

<template>
  <FeatureSection
    class="graph-section"
    title="See who calls it, and how often"
    lead="The darker the box, the more time went through it. “Hottest path” walks from the start of the request to the function that costs the most."
    split
  >
    <template #aside>
      <button type="button" class="graph-section__hottest" :aria-pressed="isHottest" @click="path = isHottest ? [] : hottest">
        <FeatureIcon :svg="BOLT" />Hottest path
      </button>
      <ol class="graph-section__path" aria-label="Call path">
        <li v-for="step in steps" :key="step.id"><b>{{ step.name }}</b><span>{{ step.percent.toFixed(1) }} %, {{ formatMs(step.ms) }}</span></li>
      </ol>
    </template>
    <CallGraphBoxes :graph="graph" :path="path" @choose="choose" />
  </FeatureSection>
</template>

<style scoped>
.graph-section {
  --split-columns: minmax(0, 1fr);
}

.graph-section__hottest {
  --icon-size: 20px;

  display: inline-flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  margin-top: 24px;
  padding: 0 20px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
}

.graph-section__hottest .feature-icon {
  color: theme('colors.warn.DEFAULT');
}

.graph-section__hottest:hover {
  background: theme('colors.landing-elevated');
}

.graph-section__hottest[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
}

.graph-section__hottest:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

/* Narrow: the path is only marked in the graph. */
.graph-section__path {
  display: none;
  min-height: 373px;
  margin: 22px 0 0;
  padding: 0;
  list-style: none;
}

.graph-section__path li {
  position: relative;
  padding: 0 0 12px 24px;
  line-height: 1.4;
}

.graph-section__path li::before {
  content: "";
  position: absolute;
  top: 6px;
  left: 3px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #ff7474;
}

.graph-section__path li:not(:last-child)::after {
  content: "";
  position: absolute;
  top: 17px;
  bottom: -4px;
  left: 7px;
  width: 1px;
  background: #6b7280;
}

.graph-section__path b {
  display: block;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-weight: 500;
  font-variant-ligatures: none;
}

.graph-section__path span {
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

@media (min-width: 1200px) {
  .graph-section {
    --split-columns: minmax(0, 360px) minmax(0, 1fr);
  }

  .graph-section__path {
    display: block;
  }
}

@media (max-width: 767px) {
  .graph-section__hottest {
    width: 100%;
  }
}
</style>
