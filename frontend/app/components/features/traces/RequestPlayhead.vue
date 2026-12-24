<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { outlineIcon } from '~/data/feature-icons'
import { ANSWER_SENT, lanes, MONEY_TAKEN, momentAt } from './trace-story'
import { traceEnd, type Trace } from './trace'
import { usePlayhead } from './usePlayhead'

// One request in time: who works and who waits, and at the chosen moment what
// the customer reads and what the bank did.
const props = defineProps<{ trace: Trace }>()

const PAUSE = outlineIcon('M6 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z', 'M14 6a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z')

// The first view: checkout has failed, the money is not taken yet.
const START = 5400
const end = traceEnd(props.trace.spans)
const services = lanes(props.trace.spans)
const percent = (ms: number) => `${ms / end * 100}%`

const box = ref<HTMLElement | null>(null)
const { at, isPlaying, isCalm, press, moveTo } = usePlayhead(box, START, end)

const seconds = computed(() => (at.value / 1000).toFixed(2))
const moment = computed(() => momentAt(at.value))
const isAnswered = computed(() => at.value >= ANSWER_SENT)
const isPaid = computed(() => at.value >= MONEY_TAKEN)
// An arrow key moves 100 ms: by the range's own step of 1 ms nothing seems to move.
function onKeydown(event: KeyboardEvent) {
  const step = { ArrowLeft: -100, ArrowDown: -100, ArrowRight: 100, ArrowUp: 100 }[event.key]
  // With Alt, Ctrl or Cmd an arrow is the browser's own, for example Back.
  if (!step || event.altKey || event.ctrlKey || event.metaKey) return
  event.preventDefault()
  moveTo(Math.min(end, Math.max(0, Math.round(at.value) + step)))
}

const button = computed(() => {
  if (isCalm.value) return 'Next moment'
  return isPlaying.value ? 'Pause' : 'Play'
})
</script>

<template>
  <div>
    <div ref="box" class="playhead">
      <div class="playhead__lanes">
        <div class="playhead__graph">
          <div v-for="lane in services" :key="lane.name" class="lane">
            <b>{{ lane.name }}</b>
            <div class="lane__track">
              <i class="lane__wait" :style="{ left: percent(lane.from), width: percent(lane.to - lane.from) }" />
              <i v-for="[from, to] in lane.works" :key="from" class="lane__work" :style="{ left: percent(from), width: percent(to - from), background: lane.color }" />
            </div>
            <span class="lane__own"><strong>{{ lane.ownMs }} ms</strong>of {{ lane.to - lane.from }} ms</span>
          </div>
          <div class="lane lane--over" aria-hidden="true">
            <span />
            <div class="playhead__time">
              <span class="playhead__fog" :style="{ left: percent(at) }" />
              <span class="playhead__line" :style="{ left: percent(at) }" />
            </div>
          </div>
        </div>
        <div class="lane lane--mark">
          <span />
          <div class="playhead__time"><span class="playhead__answer" :style="{ left: percent(ANSWER_SENT) }">answer sent at {{ ANSWER_SENT }} ms</span></div>
          <span class="lane__own">own work</span>
        </div>
        <div class="playhead__controls">
          <button type="button" class="playhead__button" @click="press"><FeatureIcon v-if="isPlaying" :svg="PAUSE" /><FeatureIcon v-else-if="!isCalm" name="play" />{{ button }}</button>
          <input
            :value="Math.round(at)"
            type="range"
            min="0"
            :max="end"
            step="1"
            aria-label="Moment of the request"
            @keydown="onKeydown"
            :aria-valuetext="`${seconds} seconds. ${moment.text}`"
            @input="moveTo(Number(($event.target as HTMLInputElement).value))"
          >
          <span class="playhead__now">{{ seconds }} s</span>
        </div>
        <p class="playhead__text" aria-live="polite">{{ moment.text }}</p>
        <p class="playhead__key"><span><i class="playhead__key-work" />works</span><span><i class="lane__wait" />waits</span></p>
      </div>
      <div class="playhead__seen">
        <div>
          <h3>Anna sees</h3>
          <div class="screen">
            <template v-if="isAnswered"><b>Payment failed</b><small>You have not been charged. Try again.</small></template>
            <template v-else><b>Paying…</b><small>84.50 EUR to Northwind</small></template>
          </div>
        </div>
        <div>
          <h3>Her bank shows</h3>
          <div class="screen screen--bank">
            <template v-if="isPaid"><b>−84.50 EUR</b><small>Northwind, just now</small></template>
            <template v-else><b>0.00 EUR</b><small>No payment to Northwind</small></template>
          </div>
        </div>
      </div>
    </div>
    <p class="playhead-verdict">Buggregator says it above the graph: <b>payments kept working 1217 ms after checkout gave up.</b> checkout waited 5000 ms and failed; payments took 6212 ms.</p>
  </div>
</template>

<style scoped>
.playhead {
  --wait: repeating-linear-gradient(115deg, var(--line-strong) 0 2px, var(--surface-2) 2px 7px);

  display: grid;
  grid-template-columns: minmax(0, 1fr) 296px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.playhead__lanes {
  min-width: 0;
  padding: 22px 24px 24px;
}

.playhead__graph,
.playhead__time {
  position: relative;
}

.lane {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr) 128px;
  gap: 16px;
  align-items: center;
  height: 46px;
  font-size: 15px;
}

.lane b {
  font-weight: 500;
}

.lane--over {
  position: absolute;
  inset: 0;
  align-items: stretch;
  height: auto;
  pointer-events: none;
}

.lane--mark {
  align-items: start;
  height: 34px;
}

.lane--mark .lane__own {
  padding-top: 6px;
}

.lane__track {
  position: relative;
  height: 22px;
}

.lane__track i {
  position: absolute;
  top: 0;
  bottom: 0;
  border-radius: 3px;
}

.lane__wait {
  border: 1px solid var(--line-strong);
  background: var(--wait);
}

.lane__work {
  min-width: 3px;
}

.lane__own {
  font-size: 13px;
  line-height: 1.35;
  text-align: right;
  color: theme('colors.on-dark.secondary');
}

.lane__own strong {
  display: block;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  color: var(--text);
}

.playhead__line,
.playhead__fog {
  position: absolute;
  top: 0;
  bottom: 0;
}

.playhead__line {
  width: 2px;
  margin-left: -1px;
  background: var(--text);
}

.playhead__fog {
  right: 0;
  background: color-mix(in srgb, var(--surface) 72%, transparent);
}

.playhead__answer {
  position: absolute;
  top: 8px;
  padding-right: 8px;
  font-size: 13px;
  line-height: 1.6;
  white-space: nowrap;
  color: theme('colors.code.text');
  transform: translateX(-100%);
}

.playhead__answer::before {
  content: "";
  position: absolute;
  top: -8px;
  right: 0;
  height: 12px;
  border-left: 1.5px dashed var(--ink-400);
}

.playhead__controls {
  display: flex;
  gap: 14px;
  align-items: center;
  margin-top: 14px;
}

.playhead__button {
  --icon-size: 20px;

  display: inline-flex;
  flex: none;
  gap: 8px;
  align-items: center;
  justify-content: center;
  min-width: 104px;
  min-height: 44px;
  padding: 0 20px;
  border-radius: 12px;
  background: theme('colors.accent.strong');
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.playhead__button:hover {
  background: theme('colors.accent.strong-hover');
}

.playhead__button:active {
  background: theme('colors.accent.strong-press');
}

.playhead__button:focus-visible,
.playhead input:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.playhead__now {
  min-width: 66px;
  font-family: "JetBrains Mono", monospace;
  font-size: 15px;
  font-weight: 500;
  text-align: right;
}

.playhead input {
  flex: 1;
  min-width: 0;
  height: 44px;
  margin: 0;
  border-radius: 6px;
  background: none;
  appearance: none;
}

.playhead input::-webkit-slider-runnable-track {
  height: 6px;
  border-radius: 3px;
  background: theme('colors.landing-border-hover');
}

.playhead input::-webkit-slider-thumb {
  width: 22px;
  height: 22px;
  margin-top: -8px;
  border: 3px solid theme('colors.landing-surface');
  border-radius: 50%;
  background: theme('colors.accent.DEFAULT');
  appearance: none;
}

.playhead input::-moz-range-track {
  height: 6px;
  border-radius: 3px;
  background: theme('colors.landing-border-hover');
}

.playhead input::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border: 3px solid theme('colors.landing-surface');
  border-radius: 50%;
  background: theme('colors.accent.DEFAULT');
}

.playhead__text {
  min-height: 48px;
  margin-top: 14px;
  font-size: 16px;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.playhead__key {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: 6px;
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

.playhead__key i {
  display: inline-block;
  width: 18px;
  height: 10px;
  margin-right: 7px;
  border-radius: 2px;
  vertical-align: -1px;
}

.playhead__key-work {
  background: var(--text-3);
}

.playhead__seen {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 22px;
  border-left: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-base');
}

.playhead__seen h3 {
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: theme('colors.on-dark.secondary');
}

.screen {
  min-height: 112px;
  padding: 16px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  background: #f8fafc;
  color: #111827;
}

.screen b {
  display: block;
  font-size: 17px;
  font-weight: 700;
  line-height: 1.3;
}

.screen small {
  display: block;
  margin-top: 4px;
  font-size: 14px;
  line-height: 1.4;
  color: #475569;
}

.screen--bank {
  background: #0f2b3d;
  color: var(--text);
}

.screen--bank b {
  font-size: 22px;
}

.screen--bank small {
  color: var(--text-2);
}

.playhead-verdict {
  margin-top: 18px;
  padding: 13px 18px;
  border: 1px solid var(--warn-line);
  border-radius: 10px;
  background: var(--warn-bg);
  font-size: 15px;
  line-height: 1.6;
  color: var(--warn);
}

.playhead-verdict b {
  font-weight: 600;
  color: var(--text);
}

@media (max-width: 899px) {
  .playhead {
    grid-template-columns: minmax(0, 1fr);
  }

  .playhead__seen {
    flex-direction: row;
    border-top: 1px solid theme('colors.landing-border');
    border-left: 0;
  }

  .playhead__seen > div {
    flex: 1;
    min-width: 0;
  }
}

@media (max-width: 639px) {
  .playhead__lanes {
    padding: 18px 14px;
  }

  .lane {
    grid-template-columns: 76px minmax(0, 1fr);
    gap: 10px;
    height: 40px;
  }

  .lane--over {
    height: auto;
  }

  .lane__own {
    display: none;
  }

  .playhead__answer {
    font-size: 12px;
  }

  .playhead__controls {
    flex-wrap: wrap;
  }

  .playhead input {
    flex: 1 0 100%;
    order: 3;
  }

  .playhead__now {
    margin-left: auto;
  }

  .playhead__seen {
    gap: 10px;
    padding: 14px;
  }

  .screen {
    min-height: 128px;
    padding: 12px;
  }

  .screen b {
    font-size: 15px;
  }

  .screen--bank b {
    font-size: 18px;
  }

  .screen small {
    font-size: 13px;
  }
}
</style>
