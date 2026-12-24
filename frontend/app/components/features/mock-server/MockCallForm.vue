<script setup lang="ts">
import { CALL_EXAMPLES, CALL_METHODS, type CallDraft } from '~/data/mock-demo'

// The call of the app: ready examples, or anything the visitor writes.
const props = defineProps<{ draft: CallDraft, exampleId: string | null }>()
const emit = defineEmits<{ pick: [id: string], change: [part: Partial<CallDraft>] }>()

const field = <K extends keyof CallDraft>(name: K) => computed({
  get: () => props.draft[name],
  set: value => emit('change', { [name]: value }),
})
const method = field('method')
const path = field('path')
const hasLogin = field('hasLogin')
const body = field('body')
</script>

<template>
  <div class="call-form">
    <div class="call-form__examples" role="group" aria-label="Examples">
      <button v-for="example in CALL_EXAMPLES" :key="example.id" type="button" :aria-pressed="exampleId === example.id" @click="emit('pick', example.id)">
        {{ example.label }}
      </button>
    </div>
    <div class="call-form__line">
      <select v-model="method" class="call-form__method" aria-label="Method">
        <option v-for="name in CALL_METHODS" :key="name">{{ name }}</option>
      </select>
      <div class="call-form__path">
        <span>:8000/mock/</span>
        <input v-model="path" aria-label="Path" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="80">
      </div>
    </div>
    <label class="call-form__login"><input v-model="hasLogin" type="checkbox">Authorization: Bearer x</label>
    <textarea v-model="body" class="call-form__body" aria-label="JSON body" spellcheck="false" maxlength="600" />
  </div>
</template>

<style scoped>
.call-form__examples {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin: 11px 0 12px;
}

.call-form__examples button {
  min-height: 34px;
  padding: 0 11px;
  border: 1px solid var(--line-strong);
  border-radius: 8px;
  background: var(--surface-2);
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-2);
}

.call-form__examples button:hover {
  background: var(--line);
  color: var(--text);
}

.call-form__examples button[aria-pressed="true"] {
  border-color: var(--action);
  background: var(--info-bg);
  box-shadow: inset 0 0 0 1px var(--action);
  font-weight: 600;
  color: var(--text);
}

.call-form__line {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 8px;
}

.call-form__method,
.call-form__path,
.call-form__body {
  border: 1px solid var(--line-strong);
  border-radius: 8px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-variant-ligatures: none;
  color: var(--text);
}

.call-form__method:hover,
.call-form__path:hover,
.call-form__body:hover {
  border-color: var(--line-strong);
}

.call-form__method {
  width: 100%;
  height: 38px;
  padding: 0 10px;
  font-weight: 500;
}

.call-form__path {
  display: flex;
  align-items: center;
  overflow: hidden;
}

.call-form__path span {
  padding-left: 11px;
  color: var(--text-3);
}

.call-form__path input {
  width: 100%;
  min-width: 0;
  height: 36px;
  padding: 0 8px 0 0;
  background: none;
  font-weight: 500;
}

.call-form__path input:focus {
  outline: 0;
}

.call-form__examples button:focus-visible,
.call-form__method:focus-visible,
.call-form__login input:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.call-form__path:focus-within,
.call-form__body:focus {
  outline: 3px solid var(--focus);
  outline-offset: 0;
}

.call-form__login {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 38px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  color: var(--text-2);
  cursor: pointer;
}

.call-form__login input {
  flex: none;
  width: 20px;
  height: 20px;
  margin: 0;
  accent-color: var(--action);
}

.call-form__body {
  display: block;
  width: 100%;
  height: 78px;
  padding: 9px 12px;
  line-height: 1.55;
  resize: vertical;
}

@media (max-width: 767px) {
  .call-form__examples button {
    flex: 1 1 30%;
    min-height: 44px;
  }

  /* 16 px: iOS zooms into a field with a smaller text. */
  .call-form__method,
  .call-form__path input,
  .call-form__body {
    font-size: 16px;
  }

  .call-form__method {
    height: 46px;
  }

  .call-form__path input {
    height: 44px;
  }

  .call-form__path span {
    font-size: 14px;
  }

  .call-form__login {
    min-height: 44px;
  }

  .call-form__body {
    height: 104px;
  }
}
</style>
