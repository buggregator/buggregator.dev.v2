<script setup lang="ts">
import { formatCount, type CallGraph, type GraphNode } from './profile'

// The boxes and lines of the call graph, placed as profiles.json says. It
// scrolls inside its frame where the screen is narrower.
const props = defineProps<{ graph: CallGraph, path: number[] }>()
defineEmits<{ choose: [id: number] }>()

// Room around the boxes for their focus rings.
const PAD = 4
const size = { width: `${props.graph.width + PAD * 2}px`, height: `${props.graph.height + PAD * 2}px` }
const node = (id: number) => props.graph.nodes.find(n => n.id === id)!

function lineOf(from: GraphNode, to: GraphNode): string {
  const [x1, y1] = [from.x + from.width / 2 + PAD, from.y + from.height + PAD]
  const [x2, y2] = [to.x + to.width / 2 + PAD, to.y + PAD]
  return `M${x1} ${y1}C${x1} ${y1 + 20},${x2} ${y2 - 20},${x2} ${y2}`
}

const lines = props.graph.edges.map(({ from, to }) => ({ from, to, d: lineOf(node(from), node(to)) }))
const boxes = props.graph.nodes.map(n => ({
  ...n,
  style: { left: `${n.x + PAD}px`, top: `${n.y + PAD}px`, width: `${n.width}px`, height: `${n.height}px`, backgroundColor: n.color, color: n.textColor },
}))

// The start of the request stands in the middle of the graph.
const frame = ref<HTMLElement | null>(null)
onMounted(() => {
  const el = frame.value
  if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
})
</script>

<template>
  <div ref="frame" class="graph" tabindex="0" role="group" aria-label="Call graph">
    <div class="graph__canvas" :style="size">
      <svg :width="graph.width + PAD * 2" :height="graph.height + PAD * 2" aria-hidden="true">
        <path v-for="line in lines" :key="`${line.from}-${line.to}`" :d="line.d" :class="{ on: path.includes(line.from) && path.includes(line.to) }" />
      </svg>
      <button
        v-for="box in boxes"
        :key="box.id"
        type="button"
        class="graph__box"
        :class="{ 'graph__box--on': path.includes(box.id) }"
        :style="box.style"
        :title="box.name"
        :aria-pressed="path.at(-1) === box.id"
        @click="$emit('choose', box.id)"
      >
        <b>{{ box.name }}</b>
        <span>{{ formatCount(box.calls) }}×, {{ box.percent.toFixed(1) }} %</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.graph {
  padding: 20px 16px;
  overflow: auto;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--surface);
}

.graph:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.graph__canvas {
  position: relative;
  margin: auto;
}

.graph svg {
  position: absolute;
  inset: 0;
}

.graph path {
  fill: none;
  stroke: var(--line-strong);
  stroke-width: 1.5;
}

.graph path.on {
  stroke: theme('colors.warn.DEFAULT');
  stroke-width: 3;
}

.graph__box {
  position: absolute;
  padding: 4px 8px;
  border: 1.5px solid var(--line-strong);
  border-radius: 6px;
  line-height: 1.3;
  text-align: center;
}

.graph__box:hover {
  border-color: var(--text);
}

.graph__box--on {
  border-color: theme('colors.warn.DEFAULT');
}

.graph__box:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.graph__box b {
  display: block;
  overflow: hidden;
  font-size: 11.5px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.graph__box span {
  font-size: 12px;
}

@media (max-width: 767px) {
  .graph {
    padding: 12px;
  }
}
</style>
