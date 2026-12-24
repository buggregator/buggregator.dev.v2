<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { IDE_ICONS } from './ide-icons'
import IdeEditor from './IdeEditor.vue'
import IdePanel from './IdePanel.vue'
import IdeTree from './IdeTree.vue'
import { PANEL_WIDTH, usePanelWidth } from './usePanelWidth'
import { usePaymentRun } from './usePaymentRun'

// The hero of /features/jetbrains-plugin: a drawn IDE with the panel in it.
// The visitor changes the timeout, runs the request and sees what arrives.
const ide = ref<HTMLElement | null>(null)
const panel = ref<InstanceType<typeof IdePanel> | null>(null)
const { timeout, isBusy, elapsed, outcome, events, caption, changeTimeout, run } = usePaymentRun(ide)
const { width, range, dividerOn } = usePanelWidth(ide, computed(() => panel.value?.$el ?? null))

const CAPTION_ICONS = { plain: 'edit', waiting: 'clock', failed: 'alert', ok: 'check' } as const
</script>

<template>
  <section class="jetbrains-hero">
    <div class="jetbrains-hero__wrap">
      <FeatureIntro
        feature="jetbrains"
        layout="row"
        title="Change a line, run it, look right"
        text="The plugin puts Buggregator into a panel of PhpStorm, IntelliJ IDEA, WebStorm and the other JetBrains IDEs. Dumps, errors, mails and logs arrive next to the code that made them."
      />

      <div ref="ide" class="ide" data-theme="dark" role="group" aria-label="A drawn IDE with the Buggregator panel" :style="width ? { '--panel-width': `${width}px` } : undefined">
        <div class="ide__top">
          <span class="ide__project"><i aria-hidden="true">N</i>shop</span>
          <span class="ide__branch"><FeatureIcon :svg="IDE_ICONS.branch" />fix/payment-timeout</span>
          <span class="ide__elapsed"><span class="sr-only">Duration of the request: </span>{{ elapsed.toFixed(2) }} s</span>
          <button type="button" class="ide__run" :aria-disabled="isBusy" @click="run"><FeatureIcon name="play" />Run</button>
        </div>
        <div class="ide__middle">
          <IdeTree />
          <IdeEditor class="ide__editor" :timeout="timeout" :is-busy="isBusy" :outcome="outcome" @step="changeTimeout" />
          <div
            class="ide__divider"
            role="separator"
            tabindex="0"
            aria-orientation="vertical"
            aria-label="Width of the panel"
            :aria-valuemin="PANEL_WIDTH.min"
            :aria-valuemax="range.max"
            :aria-valuenow="range.now"
            v-on="dividerOn"
          />
          <IdePanel ref="panel" :events="events" :is-busy="isBusy" />
          <div class="ide__stripe" aria-hidden="true">
            <span><FeatureIcon :svg="IDE_ICONS.bell" /></span><span><FeatureIcon :svg="IDE_ICONS.database" /></span><span><FeatureIcon name="bug" /></span>
          </div>
        </div>
        <p class="ide__bottom"><span>Windows switched: <b>0</b></span><span>PHP 8.5</span></p>
      </div>

      <div class="caption" :class="`caption--${caption.tone}`" aria-live="polite">
        <FeatureIcon :name="CAPTION_ICONS[caption.tone]" />
        <p><b>{{ caption.title }}</b>{{ caption.text }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.jetbrains-hero {
  --title-width: 24em;

  padding: var(--feature-hero-top) 0 40px;
}

.jetbrains-hero__wrap {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 32px;
}

.ide {
  --panel-width: 404px;

  margin-top: 22px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--shadow-window);
  color: var(--text-2);
}

.ide__top {
  display: flex;
  gap: 12px;
  align-items: center;
  height: 50px;
  padding: 0 12px 0 16px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
  font-size: 13px;
}

.ide__project {
  display: flex;
  gap: 8px;
  align-items: center;
  font-weight: 600;
}

.ide__project i {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 5px;
  background: #1f3d36;
  font-size: 11px;
  font-style: normal;
  font-weight: 700;
  color: #f5f0e6;
}

.ide__branch {
  --icon-size: 15px;

  display: flex;
  gap: 6px;
  align-items: center;
  color: var(--text-3);
}

.ide__elapsed {
  margin-left: auto;
  font-family: "JetBrains Mono", monospace;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--text-3);
}

.ide__run {
  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 36px;
  padding: 0 16px 0 12px;
  border: 1px solid var(--ok-line);
  border-radius: 8px;
  background: var(--ok-bg);
  font-weight: 600;
  color: var(--text);
}

.ide__run:hover {
  background: var(--ok-line);
}

.ide__run:active {
  background: var(--ok-bg);
}

.ide__run[aria-disabled="true"] {
  background: var(--ok-bg);
  cursor: progress;
  opacity: 0.65;
}

.ide__run:focus-visible,
.ide__divider:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.ide__run .feature-icon :deep(svg[fill="none"]) {
  fill: currentColor;
}

.ide__middle {
  display: grid;
  grid-template-rows: minmax(0, 1fr);
  grid-template-columns: 172px minmax(0, 1fr) 7px clamp(320px, var(--panel-width), calc(100% - 430px)) 42px;
  height: 456px;
}

.ide__divider {
  position: relative;
  background: var(--line);
  cursor: col-resize;
  touch-action: none;
}

.ide__divider::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 2px;
  width: 3px;
  height: 34px;
  margin-top: -17px;
  border-radius: 2px;
  background: var(--line-strong);
}

.ide__divider:hover::after,
.ide__divider:focus-visible::after {
  background: theme('colors.accent.DEFAULT');
}

.ide__stripe {
  --icon-size: 18px;

  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: center;
  padding: 8px 0;
  border-left: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--text-3);
}

.ide__stripe > span {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 7px;
}

.ide__stripe > span:last-child {
  background: theme('colors.accent.strong');
  color: var(--text);
}

.ide__bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 30px;
  padding: 0 16px;
  border-top: 1px solid var(--line);
  background: var(--surface-2);
  font-size: 12px;
  color: var(--text-3);
}

.ide__bottom b {
  font-weight: 600;
  color: var(--text);
}

.caption {
  --icon-size: 26px;

  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  gap: 12px;
  align-items: start;
  min-height: 52px;
  margin-top: 18px;
}

.caption p {
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.caption b {
  display: block;
  font-size: 17px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--text);
}

.caption--failed > .feature-icon {
  color: theme('colors.err.DEFAULT');
}

.caption--ok > .feature-icon {
  color: theme('colors.ok.DEFAULT');
}

@media (max-width: 1199px) {
  .ide__middle {
    grid-template-columns: minmax(0, 1fr) 7px clamp(320px, var(--panel-width), calc(100% - 430px)) 42px;
  }
}

@media (max-width: 999px) {
  .ide {
    --panel-width: 340px;
  }
}

@media (max-width: 767px) {
  .jetbrains-hero {
    padding: var(--feature-hero-top) 0 32px;
  }

  .jetbrains-hero__wrap {
    padding: 0 16px;
  }

  .ide__top {
    gap: 10px;
    height: 58px;
    padding: 0 10px;
  }

  .ide__branch,
  .ide__divider,
  .ide__stripe,
  .ide__bottom span:last-child {
    display: none;
  }

  .ide__run {
    min-height: 44px;
  }

  .ide__middle {
    display: block;
    height: auto;
  }

  /* The text under the IDE changes: what is below must not jump. */
  .caption {
    min-height: 124px;
  }
}
</style>
