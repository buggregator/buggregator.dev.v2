<script setup lang="ts">
import CodeWords from '~/components/ui/CodeWords.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { IDE_ICONS } from './ide-icons'
import { panelNote, panelView, SETTING_EXAMPLES, TRAP_PORT, type PanelView } from './panel-address'

// The two settings of the plugin to play with, and what the panel then shows.
const { url: firstUrl, isAuto: firstAuto } = SETTING_EXAMPLES[0]!
const settings = reactive({ url: firstUrl, isAuto: firstAuto })
const view = computed(() => panelView(settings))
const note = computed(() => panelNote(settings))

const VIEWS: Record<PanelView, { title: string, text: string }> = {
  nothing: { title: 'No address to open', text: 'The panel shows the page behind the URL. Write one, with http:// in front.' },
  trap: { title: 'Trap’s own page', text: 'The dumps, mails and logs of this project. The plugin starts Trap when the project opens.' },
  trapOff: { title: 'Nobody answers here', text: `Port ${TRAP_PORT} is where Trap listens, and nobody starts it now.` },
  ownServer: { title: 'Your server', text: 'The same page as in your browser: every module, your projects, live.' },
  teamServer: { title: 'The server of the team', text: 'Same page as for everyone else, projects included.' },
}
const NOTE_ICONS = { ok: 'check', warn: 'alert' } as const
</script>

<template>
  <div>
    <div class="examples" role="group" aria-label="Examples">
      <button
        v-for="{ id, label, url, isAuto } in SETTING_EXAMPLES"
        :key="id"
        type="button"
        :aria-pressed="settings.url.trim() === url && settings.isAuto === isAuto"
        @click="Object.assign(settings, { url, isAuto })"
      >
        {{ label }}
      </button>
    </div>
    <div class="settings">
      <div class="dialog">
        <p class="dialog__path">Settings › Languages &amp; Frameworks › <b>Buggregator</b></p>
        <div class="dialog__body">
          <p class="dialog__group">Trap</p>
          <button type="button" class="dialog__check" role="checkbox" :aria-checked="settings.isAuto" @click="settings.isAuto = !settings.isAuto">
            <i aria-hidden="true"><FeatureIcon name="check" /></i>Run automatically
          </button>
          <p class="dialog__row">Binary<span>vendor/bin/trap</span></p>
          <p class="dialog__row">Port<span>{{ TRAP_PORT }}</span></p>
          <p class="dialog__group">Web UI</p>
          <label class="dialog__row">URL<input v-model="settings.url" type="text" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
        </div>
      </div>

      <div class="result" aria-live="polite">
        <p class="result__head"><FeatureIcon name="bug" />Buggregator<code>{{ settings.url.trim() || 'no address' }}</code></p>
        <div class="result__page" :class="`result__page--${view}`">
          <FeatureIcon v-if="view === 'trap'" name="terminal" />
          <FeatureIcon v-else :svg="{ nothing: IDE_ICONS.browser, trapOff: IDE_ICONS.unplugged, ownServer: IDE_ICONS.server, teamServer: IDE_ICONS.server }[view]" />
          <h3>{{ VIEWS[view].title }}</h3>
          <p>{{ VIEWS[view].text }}</p>
        </div>
        <div class="result__note" :class="`result__note--${note.tone}`">
          <FeatureIcon v-if="note.tone === 'plain'" :svg="IDE_ICONS.minus" /><FeatureIcon v-else :name="NOTE_ICONS[note.tone]" />
          <p><CodeWords :text="note.text" /></p>
        </div>
      </div>
    </div>
    <p class="settings__scope">The settings belong to the project: set them in each one that should show the server.</p>
  </div>
</template>

<style scoped>
.examples {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: -8px;
}

.examples button {
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 10px;
  background: theme('colors.landing-surface');
  font-size: 14px;
  font-weight: 500;
}

.examples button:hover {
  background: theme('colors.landing-elevated');
}

.examples button[aria-pressed="true"] {
  border-color: transparent;
  background: var(--info-bg);
  box-shadow: inset 0 0 0 2px var(--action);
}

.examples button:focus-visible,
.dialog__check:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.settings {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px;
  margin-top: 18px;
}

.dialog {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-2);
  color: var(--text-2);
}

.dialog__path {
  padding: 13px 20px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-3);
}

.dialog__path b {
  font-weight: 600;
  color: var(--text);
}

.dialog__body {
  padding: 20px;
}

.dialog__group {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
}

.dialog__row + .dialog__group {
  margin-top: 22px;
}

.dialog__group::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--line);
}

.dialog__check {
  display: flex;
  gap: 11px;
  align-items: center;
  min-height: 44px;
  margin-bottom: 6px;
  padding: 0 4px;
  border-radius: 6px;
  font-size: 15px;
}

.dialog__check i {
  --icon-size: 14px;

  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border: 2px solid var(--text-3);
  border-radius: 5px;
}

.dialog__check .feature-icon {
  opacity: 0;
}

.dialog__check .feature-icon :deep(svg) {
  stroke-width: 3;
}

.dialog__check[aria-checked="true"] i {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.strong');
}

.dialog__check[aria-checked="true"] .feature-icon {
  opacity: 1;
}

.dialog__row {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr);
  gap: 12px;
  align-items: center;
  margin-bottom: 10px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--text-2);
}

.dialog__row span {
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  color: var(--text-3);
}

.dialog__row input {
  width: 100%;
  height: 40px;
  padding: 0 11px;
  border: 1px solid var(--line-strong);
  border-radius: 7px;
  background: var(--surface);
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  color: var(--text);
}

.dialog__row input:focus {
  outline: 3px solid var(--focus);
  outline-offset: 1px;
}

.result {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--bg-soft);
}

.result__head {
  --icon-size: 20px;

  display: flex;
  gap: 9px;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.6;
}

.result__head code {
  min-width: 0;
  margin-left: auto;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 400;
  font-variant-ligatures: none;
  text-align: right;
  color: var(--text-3);
}

.result__page {
  --icon-size: 38px;

  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 210px;
  padding: 26px;
  text-align: center;
}

.result__page > .feature-icon {
  color: var(--link);
}

.result__page--nothing > .feature-icon {
  color: theme('colors.on-dark.secondary');
}

.result__page--trap > .feature-icon {
  color: var(--ok);
}

.result__page--trapOff > .feature-icon {
  color: var(--err);
}

.result__page h3 {
  margin: 12px 0 6px;
  font-size: 19px;
  font-weight: 600;
  line-height: 1.35;
}

.result__page p {
  max-width: 27em;
  font-size: 14.5px;
  line-height: 1.55;
  color: var(--text-2);
}

.result__note {
  --icon-size: 18px;

  display: grid;
  grid-template-columns: 20px minmax(0, 1fr);
  gap: 10px;
  min-height: 74px;
  padding: 14px 18px;
  border-top: 1px solid var(--line);
  background: var(--surface-2);
  font-size: 14px;
  line-height: 1.55;
}

.result__note > .feature-icon {
  margin-top: 2px;
}

.result__note--ok > .feature-icon {
  color: theme('colors.ok.DEFAULT');
}

.result__note--warn > .feature-icon {
  color: theme('colors.warn.DEFAULT');
}

.settings__scope {
  margin-top: 16px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 999px) {
  .settings {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .examples button {
    flex: 1 1 40%;
    min-height: 44px;
  }

  .dialog__body {
    padding: 16px;
  }

  .dialog__row {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
  }

  .dialog__row input {
    height: 44px;
    font-size: 16px;
  }

  .result__head {
    flex-wrap: wrap;
  }

  .result__note {
    min-height: 116px;
  }
}
</style>
