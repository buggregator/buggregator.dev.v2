<script setup lang="ts">
import { formatCount, formatMs, ticksOf, type Bar } from './profile'

// A flame chart whose bars run to their new place when the run changes: a bar
// is the same button as long as its function stays in its row.
const props = defineProps<{
  bars: Bar[]
  rows: number
  // The run and the whole width of the chart, in ms.
  total: number
  width: number
}>()
const chosen = defineModel<string>('chosen', { required: true })

const percent = (ms: number) => ms / props.width * 100
const ticks = computed(() => ticksOf(props.width))
const gone = computed(() => props.width - props.total)
// A field narrower than this has no room for its words.
const isGoneShown = computed(() => gone.value >= 20)

const drawn = computed(() => props.bars.map(bar => ({
  ...bar,
  hasLabel: percent(bar.ms) > 3,
  // Too narrow to aim at: Tab goes past it.
  isReachable: percent(bar.ms) > 0.6,
  style: { '--depth': bar.depth, 'left': `${percent(bar.start)}%`, 'width': `${percent(bar.ms)}%`, 'background-color': bar.color },
})))
</script>

<template>
  <div class="flame" :style="{ '--rows': rows }" role="group" aria-label="Flame chart of GET /reports/december">
    <div class="flame__ruler" aria-hidden="true">
      <span v-for="tick in ticks" :key="tick" :style="{ left: `${percent(tick)}%` }">{{ tick }} ms</span>
    </div>
    <div class="flame__bars">
      <button
        v-for="bar in drawn"
        :key="bar.key"
        type="button"
        class="flame__bar"
        :style="bar.style"
        :tabindex="bar.isReachable ? 0 : -1"
        :aria-pressed="bar.name === chosen"
        :aria-label="`${bar.name}, ${formatMs(bar.ms)}, ${formatCount(bar.calls)} ${bar.calls === 1 ? 'call' : 'calls'}`"
        :title="`${bar.name}: ${formatMs(bar.ms)}`"
        @click="chosen = bar.name"
      >
        <span>{{ bar.hasLabel ? bar.name : '' }}</span>
      </button>
      <div v-if="isGoneShown" class="flame__gone" :style="{ left: `${percent(total)}%` }">{{ formatMs(gone) }} gone</div>
    </div>
  </div>
</template>

<style scoped>
.flame {
  --row: 33px;

  position: relative;
  margin: 0 20px;
  padding: 32px 0 14px;
}

.flame__ruler span {
  position: absolute;
  top: 9px;
  padding-left: 6px;
  border-left: 1px solid #4b5563;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 1.6;
  white-space: nowrap;
  color: #aab2bf;
}

.flame__bars {
  position: relative;
  height: calc(var(--rows) * var(--row));
}

.flame__bar {
  position: absolute;
  top: calc(var(--depth) * var(--row));
  min-width: 1px;
  height: calc(var(--row) - 1px);
  overflow: hidden;
  border-radius: 3px;
  box-shadow: inset -1px 0 0 #111827;
  text-align: left;
  color: #111827;
  transition: left 500ms cubic-bezier(0.2, 0.8, 0.2, 1), width 500ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.flame__bar span {
  display: block;
  overflow: hidden;
  padding: 0 9px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-weight: 500;
  font-variant-ligatures: none;
  line-height: calc(var(--row) - 1px);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.flame__bar:hover {
  filter: brightness(1.12);
}

.flame__bar[aria-pressed="true"] {
  z-index: 2;
  box-shadow: inset 0 0 0 2px #111827, 0 0 0 2px #fff;
}

.flame__bar:focus-visible {
  z-index: 3;
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 3px;
}

.flame__gone {
  position: absolute;
  inset: 0 0 0 auto;
  display: grid;
  place-items: center;
  margin-left: 10px;
  border: 1.5px dashed rgba(74, 222, 128, 0.55);
  border-radius: 6px;
  background: repeating-linear-gradient(-45deg, rgba(74, 222, 128, 0.07) 0 10px, transparent 10px 20px);
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: theme('colors.ok.DEFAULT');
}

@media (max-width: 767px) {
  .flame {
    /* A bar is a pixel lower than its row: 44 px for a finger. */
    --row: 45px;

    margin: 0 12px;
  }

  .flame__bar span {
    padding: 0 5px;
    font-size: 11px;
  }

  .flame__gone {
    font-size: 20px;
  }
}
</style>
