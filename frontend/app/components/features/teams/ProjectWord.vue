<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import ProjectBug from './ProjectBug.vue'
import { ADDRESSES, EXAMPLE_KEYS, isSentryNumber, MAX_KEY, projectNote, toProjectKey } from './project-word'
import { TEAM_ICONS } from './team-icons'

// Type a word and see it in the address of every client.
const key = ref('shop')
const note = computed(() => projectNote(key.value))

// What cannot be in a key leaves the field at once, also when the key itself
// stays the same (then Vue has nothing to redraw).
function onInput(event: Event) {
  const input = event.target as HTMLInputElement
  key.value = toProjectKey(input.value)
  if (input.value !== key.value) input.value = key.value
}
</script>

<template>
  <div class="word">
    <div>
      <label class="word__label" for="project-word">Name your project</label>
      <div class="word__field">
        <FeatureIcon :svg="TEAM_ICONS.folder" />
        <input id="project-word" :value="key" :maxlength="MAX_KEY" autocomplete="off" autocapitalize="none" spellcheck="false" @input="onInput">
      </div>
      <div class="word__examples" role="group" aria-label="Examples">
        <button v-for="example in EXAMPLE_KEYS" :key="example" type="button" :aria-pressed="key === example" @click="key = example">
          <ProjectBug v-if="!isSentryNumber(example)" :project-key="example" />{{ example }}
        </button>
      </div>
      <p class="word__note" aria-live="polite"><FeatureIcon v-if="note.isWarning" name="alert" />{{ note.before }}<b>{{ note.project }}</b>{{ note.after }}</p>
    </div>

    <dl class="word__addresses">
      <div v-for="(address, i) in ADDRESSES" :key="address.client">
        <dt>{{ address.client }}</dt>
        <dd><code>{{ address.before }}<mark :class="{ 'is-number': i === 0 && isSentryNumber(key) }">{{ key || 'default' }}</mark>{{ address.after }}</code></dd>
      </div>
    </dl>
  </div>
</template>

<style scoped>
.word {
  display: grid;
  grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
  gap: 48px;
  align-items: start;
}

.word > * {
  min-width: 0;
}

.word__label {
  display: block;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.word__field {
  --icon-size: 20px;

  display: flex;
  gap: 10px;
  align-items: center;
  margin-top: 8px;
  padding: 0 14px;
  border: 1px solid var(--line-strong);
  border-radius: 12px;
  background: theme('colors.landing-deepest');
  color: theme('colors.on-dark.secondary');
}

.word__field:focus-within {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.word__field input {
  flex: 1;
  min-width: 0;
  height: 50px;
  border: 0;
  outline: 0;
  background: none;
  font-family: "JetBrains Mono", monospace;
  font-size: 17px;
  font-weight: 500;
  color: var(--text);
}

.word__examples {
  --bug-size: 18px;

  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.word__examples button {
  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 36px;
  padding: 0 12px 0 8px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 9px;
  background: theme('colors.landing-surface');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
}

.word__examples button:last-child {
  padding: 0 12px;
}

.word__examples button:hover {
  background: theme('colors.landing-elevated');
}

.word__examples button[aria-pressed="true"] {
  border-color: transparent;
  background: var(--info-bg);
  box-shadow: inset 0 0 0 2px var(--action);
}

.word__examples button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.word__note {
  --icon-size: 18px;

  min-height: 3.2em;
  margin-top: 18px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.word__note b {
  font-weight: 600;
  overflow-wrap: anywhere;
  color: var(--text);
}

.word__note .feature-icon {
  margin-right: 6px;
  vertical-align: -4px;
  color: theme('colors.warn.DEFAULT');
}

.word__addresses {
  margin: 0;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.code.bg');
}

.word__addresses > div {
  display: grid;
  grid-template-columns: 148px minmax(0, 1fr);
  gap: 16px;
  align-items: baseline;
  padding: 14px 18px;
}

.word__addresses > div + div {
  border-top: 1px solid theme('colors.code.border');
}

.word__addresses dt {
  font-size: 14px;
  font-weight: 500;
}

.word__addresses dd {
  margin: 0;
}

.word__addresses code {
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-variant-ligatures: none;
  line-height: 1.6;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

.word__addresses mark {
  margin: 0 -1px;
  padding: 2px 5px;
  border-radius: 4px;
  background: var(--info-bg);
  box-shadow: inset 0 0 0 1px var(--info-line);
  color: var(--info);
}

.word__addresses mark.is-number {
  background: var(--warn-bg);
  color: var(--warn);
  box-shadow: inset 0 0 0 1px theme('colors.warn.DEFAULT');
}

@media (max-width: 999px) {
  .word {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }
}

@media (max-width: 767px) {
  .word__examples button {
    min-height: 44px;
  }

  .word__addresses > div {
    grid-template-columns: minmax(0, 1fr);
    gap: 4px;
    padding: 12px 14px;
  }
}
</style>
