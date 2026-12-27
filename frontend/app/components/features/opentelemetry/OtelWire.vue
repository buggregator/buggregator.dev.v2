<script setup lang="ts">
import { portOf, type Address } from './otlp-setup'
import { WIRE_WIDTH, wireDots, wireLanes } from './wire'

// Between the app and Buggregator: three signals run to the port, or fade out
// before it. A picture; the words are in the live line of OtelArrivals.
const props = defineProps<{ address: Address, isArriving: boolean }>()

const ROUND_SECONDS = 2.6
// Then the signals stand still, where they began; another address sends them again.
const ROUNDS = 5
// The picture of the server, and the only one with reduced motion.
const STILL = 0.45

const box = ref<HTMLElement | null>(null)
const height = ref(488)
const time = ref(STILL)
const lanes = computed(() => wireLanes(height.value))
const dots = computed(() => wireDots(time.value, height.value, props.isArriving))
const said = computed(() => {
  if (!props.isArriving) return 'refused'
  return props.address.protocol === 'grpc' ? 'gRPC' : 'HTTP'
})

const loop = useFrameLoop(box, (seconds) => {
  const isOver = seconds >= ROUNDS * ROUND_SECONDS
  time.value = isOver ? STILL : (STILL + seconds / ROUND_SECONDS) % 1
  if (isOver) loop.stop()
})

function run() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  loop.reset()
  loop.start()
}
watch(() => [props.address, props.isArriving], run)

// The drawing is as high as the two sides next to it. 0: it is not shown.
let observer: ResizeObserver | null = null
onMounted(() => {
  observer = new ResizeObserver(() => { height.value = box.value?.clientHeight || height.value })
  observer.observe(box.value!)
  run()
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="box" class="otel-wire" :class="{ 'otel-wire--refused': !isArriving }" aria-hidden="true">
    <svg :viewBox="`0 0 ${WIRE_WIDTH} ${height}`" preserveAspectRatio="none">
      <path v-for="lane in lanes" :key="lane.signal" :d="lane.d" />
      <text v-for="lane in lanes" :key="lane.signal" x="12" :y="lane.labelY">{{ lane.signal }}</text>
      <circle v-for="dot in dots" :key="dot.key" :class="`is-${dot.signal}`" r="4.5" :cx="dot.x" :cy="dot.y" :opacity="dot.opacity" />
    </svg>
    <div class="otel-wire__port">{{ portOf(address) }}<small>{{ said }}</small></div>
  </div>
</template>

<style scoped>
.otel-wire {
  position: relative;
  border-right: 1px solid var(--line);
  background: var(--bg-soft);
}

.otel-wire svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.otel-wire path {
  fill: none;
  stroke: var(--line-strong);
  stroke-width: 1.5;
}

.otel-wire text {
  font-size: 12px;
  font-weight: 500;
  fill: var(--text-2);
}

.is-traces { fill: var(--blue-400); }
.is-logs { fill: #22d3ee; }
.is-metrics { fill: #a78bfa; }

.otel-wire__port {
  position: absolute;
  z-index: 2;
  top: 50%;
  right: -1px;
  display: grid;
  gap: 2px;
  justify-items: center;
  min-width: 74px;
  padding: 9px 8px;
  border: 1.5px solid theme('colors.ok.DEFAULT');
  border-radius: 10px;
  background: var(--ok-bg);
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.2;
  color: var(--text);
  transform: translate(50%, -50%);
}

.otel-wire__port small {
  font-family: "DM Sans", sans-serif;
  font-size: 12px;
  color: var(--ok);
}

.otel-wire--refused .otel-wire__port {
  border-color: theme('colors.err.DEFAULT');
  background: var(--err-bg);
}

.otel-wire--refused .otel-wire__port small {
  color: var(--err);
}

@media (max-width: 1199px) {
  .otel-wire {
    display: none;
  }
}

/* The app stands above Buggregator: a short wire, top to bottom. */
@media (max-width: 899px) {
  .otel-wire {
    display: block;
    height: 112px;
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }

  .otel-wire svg {
    display: none;
  }

  .otel-wire::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 30px;
    left: 50%;
    border-left: 2px dashed var(--line-strong);
  }

  .otel-wire__port {
    top: auto;
    right: auto;
    bottom: -1px;
    left: 50%;
    transform: translate(-50%, 50%);
  }
}
</style>
