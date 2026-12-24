<script setup lang="ts">
import FeatureSwitch from '~/components/features/page/FeatureSwitch.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { codePieces } from '~/shared/lib/code/code-pieces'
import { formatMs } from './profile'
import type { Fix } from './report-story'

// One fix of the report: its diff, the switch that puts it in, and what it
// saves right now.
const props = defineProps<{ fix: Fix, saved: number | null }>()
const isOn = defineModel<boolean>({ required: true })

const titleId = useId()
const KINDS = { '−': 'minus', '+': 'plus', ' ': 'same' } as const
const lines = props.fix.diff.map(({ mark, code }) => ({ mark, kind: KINDS[mark], pieces: codePieces(code, 'phpFull') }))

// A line wider than its box scrolls with the keyboard too.
const box = ref<HTMLElement | null>(null)
const { canScrollLeft, canScrollRight } = useScrollEdges(box)
</script>

<template>
  <article class="fix" :class="{ 'fix--on': isOn }">
    <header>
      <h2 :id="titleId">{{ fix.title }}</h2>
      <FeatureSwitch v-model="isOn" class="fix__switch" :aria-labelledby="titleId" />
    </header>
    <pre ref="box" :tabindex="canScrollLeft || canScrollRight ? 0 : undefined"><code><span v-for="(line, i) in lines" :key="i" class="fix__line" :class="`fix__line--${line.kind}`"><i>{{ line.mark }}</i><span v-for="(piece, j) in line.pieces" :key="j" :class="piece.kind && `fix__${piece.kind}`">{{ piece.text }}</span>{{ '\n' }}</span></code></pre>
    <p class="fix__saved" :class="{ 'fix__saved--on': saved !== null }">
      <template v-if="saved === null">{{ fix.before }}</template>
      <template v-else><FeatureIcon name="check" />saves {{ formatMs(saved) }}</template>
    </p>
  </article>
</template>

<style scoped>
.fix {
  min-width: 0;
  padding: 16px 20px 14px;
}

.fix header {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}

.fix h2 {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.4;
}

/* The header keeps the height of its title. */
.fix__switch {
  flex: none;
  margin: -8px 0;
}

.fix pre:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.fix pre {
  min-height: 88px;
  margin: 10px 0 8px;
  overflow-x: auto;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-variant-ligatures: none;
  line-height: 22px;
  color: theme('colors.code.text');
}

.fix__line {
  display: block;
  width: max-content;
  min-width: 100%;
  min-height: 22px;
  padding-right: 8px;
  white-space: pre;
}

.fix__line i {
  display: inline-block;
  width: 18px;
  font-style: normal;
  text-align: center;
  color: var(--text-2);
}

.fix__line--minus { background: var(--err-bg); }
.fix__line--plus { background: var(--ok-bg); }
.fix--on .fix__line--minus { background: var(--err-bg); }
.fix--on .fix__line--plus { background: var(--ok-bg); }

.fix:not(.fix--on) .fix__line--plus,
.fix--on .fix__line--minus {
  opacity: 0.8;
}

.fix__string { color: theme('colors.code.string'); }
.fix__keyword { color: theme('colors.code.keyword'); }
.fix__variable { color: theme('colors.code.number'); }
.fix__name { color: theme('colors.code.number'); }

.fix__saved {
  display: flex;
  gap: 6px;
  align-items: center;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.fix__saved--on {
  font-weight: 600;
  color: theme('colors.ok.DEFAULT');
}

@media (max-width: 767px) {
  .fix {
    padding: 14px;
  }

  .fix pre {
    min-height: 0;
    font-size: 11.5px;
  }
}
</style>
