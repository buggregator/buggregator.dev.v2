<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import RichLine from '~/components/features/page/RichLine.vue'
import DebugBar from './DebugBar.vue'
import DebugSource from './DebugSource.vue'
import DebugStack from './DebugStack.vue'
import DebugVariables from './DebugVariables.vue'
import SessionEnd from './SessionEnd.vue'
import ShopReceipt from './ShopReceipt.vue'
import { fileName, type Session } from './debugger'
import { XDEBUG_ICONS } from './icons'
import { receiptAt } from './receipt'
import { storyLine } from './story'
import { useDebugger } from './useDebugger'

// The hero of /features/xdebug: a recorded session the visitor steps through,
// and the receipt that goes wrong while they do.
const props = defineProps<{ session: Session }>()
const { pauses, sources } = props.session

const {
  at, pause, frame, frameIndex, ending, note, isStepped, isAsking, moves, breakpoints, openVariables, changed, secondsLeft,
  step, end, start, toggleLine, toggleVariable,
} = useDebugger(props.session)

const story = computed(() => note.value || storyLine(pauses, at.value, ending.value))
// Only Stop leaves the rest undone: the other ends run to the last line.
const receipt = computed(() => receiptAt(pauses, ending.value && ending.value !== 'stopped' ? pauses.length - 1 : at.value))
const folder = computed(() => frame.value.file.slice(0, -fileName(frame.value.file).length))
</script>

<template>
  <section class="xdebug-hero">
    <div class="xdebug-hero__wrap">
      <FeatureIntro
        feature="xdebug"
        layout="row"
        title="Pause PHP and step through it in your browser"
        text="Buggregator drives the Xdebug session from its own page. No IDE to set up."
      />

      <div class="stage">
        <div class="stage__story">
          <p aria-live="polite"><RichLine :text="story" /></p>
          <button type="button" class="stage__again" @click="start"><FeatureIcon :svg="XDEBUG_ICONS.again" />Start again</button>
        </div>

        <div class="window" :class="{ 'window--ended': ending }">
          <div class="window__code">
            <DebugBar
              v-model:is-asking="isAsking"
              :is-ended="Boolean(ending)"
              :is-stepped="isStepped"
              :seconds-left="secondsLeft"
              @step="step"
              @release="end('released')"
              @stop="end('stopped')"
            />
            <p class="window__file">{{ folder }}<b>{{ fileName(frame.file) }}</b>:{{ frame.line }}</p>
            <DebugSource
              :frame="frame"
              :lines="sources[frame.file]!"
              :breakpoints="breakpoints"
              :is-caller="frameIndex > 0"
              :moves="moves"
              :toggle="toggleLine"
            />
            <SessionEnd v-if="ending" :ending="ending" />
          </div>
          <div class="window__side">
            <DebugVariables :variables="frame.variables" :open="openVariables" :changed="changed" :frame-index="frameIndex" @toggle="toggleVariable" />
            <DebugStack v-model="frameIndex" :frames="pause.frames" />
          </div>
        </div>

        <ShopReceipt class="stage__receipt" :receipt="receipt" />
      </div>
      <p class="xdebug-hero__note">A recorded session of real PHP code. Click a line number to move the breakpoint.</p>
    </div>
  </section>
</template>

<style scoped>
.xdebug-hero {
  padding: var(--feature-hero-top) 0 56px;
  background: radial-gradient(ellipse 60% 50% at 40% 0, rgba(251, 191, 36, 0.06), transparent 70%) theme('colors.landing-deepest');
}

.xdebug-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.xdebug-hero__note {
  margin-top: 14px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 292px;
  gap: 0 24px;
  margin-top: 24px;
}

.stage__story {
  display: flex;
  gap: 16px;
  align-items: center;
  min-height: 70px;
  padding: 12px 14px 12px 18px;
  border: 1px solid theme('colors.landing-border');
  border-bottom: 0;
  border-radius: 14px 14px 0 0;
  background: theme('colors.landing-surface');
}

.stage__story p {
  flex: 1;
  font-size: 15px;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.stage__again {
  --icon-size: 16px;

  display: inline-flex;
  flex: none;
  gap: 8px;
  align-items: center;
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-size: 13px;
  font-weight: 500;
}

.stage__again:hover {
  background: theme('colors.landing-elevated');
}

.stage__again:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.stage__receipt {
  grid-row: 1 / 3;
  grid-column: 2;
  align-self: center;
}

/* The code comes first in the page: its bar is what a keyboard needs first. */
.window {
  display: grid;
  grid-template-columns: 286px minmax(0, 1fr);
  height: 500px;
  overflow: hidden;
  border: 1px solid var(--xd-line);
  border-radius: 0 0 14px 14px;
  background: var(--xd-code);
}

.window__code {
  position: relative;
  display: flex;
  grid-row: 1;
  grid-column: 2;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.window__side {
  grid-row: 1;
  grid-column: 1;
  min-width: 0;
  overflow: auto;
  border-right: 1px solid var(--xd-line);
  background: var(--xd-panel);
}

.window__side :deep(.debug-side__title) {
  padding: 0 12px;
  font-size: 12px;
  font-weight: 600;
  line-height: 30px;
  color: #d1d5db;
}

.window__side :deep(.debug-side__title span) {
  margin-left: 4px;
  font-weight: 400;
  color: var(--xd-muted);
}

.window__file {
  flex: none;
  height: 34px;
  padding: 0 14px;
  border-bottom: 1px solid var(--xd-line);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 34px;
  color: #c3cad5;
}

.window__file b {
  color: #fff;
}

.window--ended .source,
.window--ended .window__side {
  opacity: 0.45;
}

@media (max-width: 1199px) {
  .stage {
    grid-template-columns: minmax(0, 1fr) 250px;
    gap: 0 18px;
  }

  .window {
    grid-template-columns: 236px minmax(0, 1fr);
  }
}

@media (max-width: 899px) {
  .stage {
    grid-template-columns: minmax(0, 1fr);
  }

  .stage__receipt {
    grid-row: auto;
    grid-column: 1;
    margin-top: 18px;
  }
}

/* A phone: the text, the buttons and the code, the receipt, the variables. */
@media (max-width: 767px) {
  .xdebug-hero {
    padding: var(--feature-hero-top) 0 44px;
  }

  .xdebug-hero__wrap {
    padding: 0 16px;
  }

  .stage {
    display: flex;
    flex-direction: column;
  }

  .stage__story {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
    padding: 12px 14px;
  }

  .stage__story p {
    flex: none;
    min-height: 90px;
  }

  .stage__again {
    min-height: 44px;
  }

  .window {
    display: contents;
  }

  .window__code {
    border: 1px solid var(--xd-line);
    border-top: 0;
    background: var(--xd-code);
  }

  .stage__receipt {
    order: 1;
    margin: 0;
    padding: 16px;
    border: 1px solid var(--xd-line);
    border-top: 0;
    background: var(--xd-bar);
    filter: none;
  }

  .window__side {
    order: 2;
    border: 1px solid var(--xd-line);
    border-top: 0;
    border-radius: 0 0 14px 14px;
  }

  .window__side :deep(.debug-side__title) {
    line-height: 44px;
  }
}
</style>
