<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import CheckRow from './CheckRow.vue'
import type { Fate, Storage } from './restart'
import { HOST } from './story'
import { TEAM_ICONS } from './team-icons'
import { useRestart } from './useRestart'

// Two settings, one restart: what the team finds afterwards.
const RESULT_ICONS: Record<Fate, 'check' | 'alert' | 'times'> = { live: 'check', half: 'alert', gone: 'times' }

const storage = reactive<Storage>({ isDatabaseInFile: true, areFilesOnDisk: false })
const { left, note, isRestarting, restart } = useRestart(storage)
</script>

<template>
  <div class="restart">
    <div>
      <CheckRow v-model="storage.isDatabaseInFile" title="Database in a file" text="DATABASE_DSN=/data/buggregator.db" />
      <CheckRow v-model="storage.areFilesOnDisk" title="Attachments on disk" text="STORAGE_MODE=filesystem" />
      <button type="button" class="restart__button" @click="restart"><FeatureIcon name="refresh" />Restart the server</button>
      <p class="restart__note" aria-live="polite">{{ note }}</p>
    </div>

    <div class="restart__server">
      <p class="restart__bar">
        <FeatureIcon :svg="TEAM_ICONS.server" />{{ HOST }}
        <span><FeatureIcon :name="isRestarting ? 'refresh' : 'check'" />{{ isRestarting ? 'restarting' : 'running again' }}</span>
      </p>
      <ul :class="{ 'is-down': isRestarting }">
        <li v-for="thing in left" :key="thing.id" :class="`is-${thing.fate}`">
          <FeatureIcon :svg="TEAM_ICONS[thing.icon]" class="restart__icon" />
          <b>{{ thing.title }}</b>
          <small>{{ thing.text }}</small>
          <span class="restart__result"><FeatureIcon :name="RESULT_ICONS[thing.fate]" />{{ thing.result }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.restart {
  display: grid;
  grid-template-columns: 340px minmax(0, 1fr);
  gap: 36px;
  align-items: start;
}

.restart > * {
  min-width: 0;
}

.restart__button {
  --icon-size: 20px;

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 44px;
  margin-top: 6px;
  border-radius: 12px;
  background: theme('colors.accent.strong');
  font-size: 14px;
  font-weight: 500;
  transition: background-color 150ms ease;
}

.restart__button:hover {
  background: theme('colors.accent.strong-hover');
}

.restart__button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.restart__note {
  min-height: 4.8em;
  margin-top: 16px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.restart__server {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.restart__bar {
  --icon-size: 20px;

  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  padding: 14px 18px;
  border-bottom: 1px solid theme('colors.landing-border');
  font-size: 15px;
  font-weight: 600;
}

.restart__bar > span:last-child {
  --icon-size: 14px;

  display: inline-flex;
  gap: 5px;
  align-items: center;
  margin-left: auto;
  padding: 2px 7px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  color: theme('colors.ok.DEFAULT');
}

.restart__server ul {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 18px;
  list-style: none;
}

.restart__server li {
  display: flex;
  flex-direction: column;
  min-height: 196px;
  padding: 16px 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  background: var(--surface);
  transition: opacity 0.35s, transform 0.35s, border-color 0.35s;
}

.restart__server .is-down li {
  opacity: 0.25;
  transform: scale(0.97);
}

.restart__icon {
  --icon-size: 26px;

  color: theme('colors.accent.DEFAULT');
}

.restart__server li b {
  margin: 14px 0 4px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
}

.restart__server li small {
  font-size: 13px;
  line-height: 1.45;
  color: theme('colors.on-dark.secondary');
}

.restart__result {
  display: flex;
  gap: 6px;
  align-items: center;
  margin-top: auto;
  padding-top: 12px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.6;
  color: theme('colors.ok.DEFAULT');
}

.restart__server li.is-half {
  border-color: var(--warn-line);
  background: var(--warn-bg);
}

.is-half .restart__result {
  color: theme('colors.warn.DEFAULT');
}

.restart__server li.is-gone {
  border-color: var(--err-line);
  border-style: dashed;
  background: var(--err-bg);
}

.is-gone .restart__icon {
  color: var(--text-3);
}

.is-gone .restart__result {
  color: theme('colors.err.DEFAULT');
}

@media (max-width: 1199px) {
  .restart {
    grid-template-columns: 290px minmax(0, 1fr);
    gap: 24px;
  }

  .restart__server ul {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .restart__server li {
    min-height: 170px;
  }
}

@media (max-width: 999px) {
  .restart {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .restart__server ul {
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding: 12px;
  }

  .restart__server li {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr);
    gap: 0 12px;
    min-height: 0;
    padding: 12px 14px;
  }

  .restart__server li b {
    margin: 0;
  }

  .restart__server li small,
  .restart__result {
    grid-column: 2;
  }

  .restart__result {
    padding-top: 6px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .restart__server li {
    transition: none;
  }
}
</style>
