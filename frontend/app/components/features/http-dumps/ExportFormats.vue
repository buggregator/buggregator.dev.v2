<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import { EXPORT_FILES } from '~/data/http-dumps-demo'

// The webhook in the three formats of the export; «Download» saves the file
// from the page itself.
// `config` colours the names of headers as well as keys.
const LANGS = { curl: 'sh', http: 'config', har: 'json' } as const
const format = ref(EXPORT_FILES[0]!.id)
const file = computed(() => EXPORT_FILES.find(f => f.id === format.value)!)

const box = ref<HTMLElement | null>(null)
watch(format, () => { if (box.value) box.value.scrollTop = 0 })

function download() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([file.value.text]))
  link.download = file.value.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
</script>

<template>
  <div class="export">
    <div class="export__formats" role="group" aria-label="Format">
      <button v-for="{ id, label, use } in EXPORT_FILES" :key="id" type="button" :aria-pressed="format === id" @click="format = id">
        <b>{{ label }}</b><span>{{ use }}</span>
      </button>
    </div>
    <p class="export__use" aria-hidden="true">{{ file.use }}</p>
    <div class="export__file">
      <div class="export__bar">
        <span>{{ file.name }}</span>
        <button type="button" @click="download">Download</button>
      </div>
      <pre ref="box" tabindex="0" aria-label="The exported file"><CodeText :code="file.text" :lang="LANGS[file.id]" /></pre>
    </div>
  </div>
</template>

<style scoped>
.export {
  display: grid;
  grid-template-columns: 330px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.export__formats {
  display: grid;
  gap: 10px;
}

.export__formats button {
  padding: 14px 16px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
  text-align: left;
}

.export__formats button:hover {
  background: theme('colors.landing-elevated');
}

.export__formats button[aria-pressed="true"] {
  border-color: transparent;
  background: linear-gradient(var(--link), var(--link)) 0 50% / 3px calc(100% - 20px) no-repeat, var(--info-bg);
}

.export__formats b {
  display: block;
  font-family: "JetBrains Mono", monospace;
  font-size: 16px;
  font-weight: 600;
}

.export__formats span,
.export__use {
  margin-top: 3px;
  font-size: 14.5px;
  line-height: 1.45;
  color: theme('colors.on-dark.secondary');
}

.export__formats span {
  display: block;
}

.export__use {
  display: none;
}

.export__file {
  min-width: 0;
  overflow: hidden;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

.export__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7px 8px 7px 18px;
  border-bottom: 1px solid theme('colors.code.border');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  color: theme('colors.code.comment');
}

.export__bar button {
  min-height: 36px;
  padding: 0 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 9px;
  font-family: "DM Sans", sans-serif;
  color: var(--text);
}

.export__bar button:hover {
  background: theme('colors.landing-elevated');
}

.export button:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.export pre {
  height: 318px;
  margin: 0;
  padding: 18px;
  overflow: auto;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.7;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  color: theme('colors.code.text');
}

.export pre:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

@media (max-width: 1239px) {
  .export {
    grid-template-columns: 270px minmax(0, 1fr);
  }
}

@media (max-width: 899px) {
  .export {
    grid-template-columns: minmax(0, 1fr);
  }

  .export__formats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

/* A phone: the three names in a row, and what the picked one is for. */
@media (max-width: 767px) {
  .export {
    gap: 12px;
  }

  .export__formats button {
    min-height: 44px;
    padding: 0 8px;
    text-align: center;
  }

  /* Side by side: the line of the chosen one is under it. */
  .export__formats button[aria-pressed="true"] {
    background: linear-gradient(var(--link), var(--link)) 50% 100% / calc(100% - 24px) 3px no-repeat, var(--info-bg);
  }

  .export__formats b {
    font-size: 15px;
  }

  .export__formats span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  .export__use {
    display: block;
    min-height: 42px;
    margin: 0;
  }

  .export__bar button {
    min-height: 44px;
  }

  .export pre {
    height: 300px;
    padding: 14px;
    font-size: 12px;
  }
}
</style>
