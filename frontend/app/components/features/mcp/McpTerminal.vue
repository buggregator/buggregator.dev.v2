<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { CODE_FILE, CODE_LENGTH, LOG, QUESTION, type EvidenceId, type Run } from '~/data/mcp-demo'

// The session of the assistant: the question, what it read and the answer.
// What it read and the claims of the answer are buttons: they show the proof.
defineProps<{ run: Run, evidence: EvidenceId }>()
const emit = defineEmits<{ show: [id: EvidenceId] }>()
const hasEvents = defineModel<boolean>('hasEvents', { required: true })

const MODES = [{ value: true, label: 'With the events' }, { value: false, label: 'Code only' }] as const
const services = new Set(LOG.map(line => line.service)).size
</script>

<template>
  <div class="terminal">
    <div class="terminal__bar">
      <span class="terminal__name"><FeatureIcon name="terminal" />Claude Code</span>
      <SegmentedButtons v-model="hasEvents" :options="MODES" label="What the assistant can read" class="terminal__modes" />
    </div>
    <div class="terminal__body" aria-live="polite">
      <p class="terminal__question"><span aria-hidden="true">&gt;</span><span>{{ QUESTION }}</span></p>

      <button v-if="hasEvents" type="button" class="terminal__read" :aria-pressed="evidence === 'logs'" @click="emit('show', 'logs')">
        <b>buggregator: logs_list</b> search “NW-20418”<span>{{ LOG.length }} lines from {{ services }} services</span>
      </button>
      <p v-else class="terminal__read terminal__read--empty">
        <b>buggregator: logs_list</b> search “NW-20418”<span>empty, nothing was sent here</span>
      </p>
      <button type="button" class="terminal__read" :aria-pressed="evidence === 'code'" @click="emit('show', 'code')">
        <b>Read</b> {{ CODE_FILE }}<span>{{ CODE_LENGTH }} lines</span>
      </button>

      <!-- A claim is a link with the role of a button: a <button> does not break over lines. -->
      <p class="terminal__answer">
        <template v-for="(piece, i) in run.answer" :key="i">
          <a
            v-if="piece.claim"
            role="button"
            href="#evidence"
            class="terminal__claim"
            :aria-pressed="evidence === piece.claim"
            @click.prevent="emit('show', piece.claim)"
            @keydown.space.prevent="emit('show', piece.claim)"
          >{{ piece.text }}</a>
          <code v-else-if="piece.isCode">{{ piece.text }}</code>
          <template v-else>{{ piece.text }}</template>
        </template>
      </p>
      <p class="terminal__note">{{ run.note }}</p>
    </div>
  </div>
</template>

<style scoped>
.terminal {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: #0b0f16;
  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.35);
}

.terminal__bar {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px 8px 16px;
  border-bottom: 1px solid theme('colors.code.border');
  background: theme('colors.code.bg');
}

.terminal__name {
  display: flex;
  gap: 8px;
  align-items: center;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  color: theme('colors.code.text');
}

.terminal__body {
  min-height: 452px;
  padding: 18px;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-variant-ligatures: none;
  line-height: 1.65;
  color: theme('colors.code.text');
}

.terminal__question {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px;
  margin: 0 -4px 16px;
  padding: 10px 12px;
  border-radius: 8px;
  background: #1a2130;
  color: #fff;
}

.terminal__question span:first-child {
  color: theme('colors.accent.DEFAULT');
}

.terminal__read {
  display: block;
  width: calc(100% + 16px);
  margin: 0 -8px 4px;
  padding: 6px 8px;
  border: 1px solid transparent;
  border-radius: 7px;
  text-align: left;
}

.terminal__read::before {
  content: "";
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 10px;
  border-radius: 50%;
  background: #4ade80;
  vertical-align: 1px;
}

.terminal__read--empty::before {
  background: #6b7484;
}

.terminal__read b {
  font-weight: 500;
  color: #fff;
}

.terminal__read span {
  display: block;
  padding-left: 18px;
  color: theme('colors.code.comment');
}

button.terminal__read:hover {
  background: #161d2a;
}

button.terminal__read[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
}

.terminal__read:focus-visible,
.terminal__claim:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.terminal__answer {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid theme('colors.code.border');
  font-family: "DM Sans", sans-serif;
  font-size: 15.5px;
  line-height: 1.7;
  color: #e6e9ee;
}

.terminal__answer code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.92em;
  font-weight: 500;
}

.terminal__claim {
  margin: 0 -3px;
  padding: 1px 3px;
  border-radius: 4px;
  background: rgba(96, 165, 250, 0.13);
  box-shadow: inset 0 -2px 0 theme('colors.accent.DEFAULT');
  color: #fff;
  text-decoration: none;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
}

.terminal__claim:hover {
  background: rgba(96, 165, 250, 0.28);
}

.terminal__claim[aria-pressed="true"] {
  background: var(--mcp-mark);
  box-shadow: none;
  font-weight: 500;
  color: var(--mcp-on-mark);
}

.terminal__note {
  margin-top: 12px;
  font-family: "DM Sans", sans-serif;
  font-size: 13.5px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 899px) {
  .terminal__body {
    min-height: 0;
  }
}

/* 44 px for a finger: the padding is outside of the line and of the colour. */
@media (max-width: 767px) {
  .terminal__claim {
    padding: 13px 3px;
    background-clip: content-box;
    box-shadow: none;
    text-decoration: underline 2px theme('colors.accent.DEFAULT');
    text-underline-offset: 5px;
  }

  .terminal__claim[aria-pressed="true"] {
    background-clip: content-box;
    text-decoration: none;
  }
}

@media (max-width: 599px) {
  .terminal__bar {
    flex-wrap: wrap;
    padding: 10px 12px;
  }

  .terminal__modes {
    width: 100%;
  }

  .terminal__modes :deep(button) {
    flex: 1;
  }

  .terminal__body {
    padding: 14px;
    font-size: 13px;
  }

  .terminal__read {
    min-height: 44px;
  }

  .terminal__answer {
    line-height: 2;
  }

  .terminal__claim {
    line-height: 1.95;
  }
}
</style>
