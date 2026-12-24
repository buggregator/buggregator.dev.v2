<script setup lang="ts">
import { PROJECT_MAX_LENGTH, projectKey, projectsAfter, urlParts } from './address'

// A name typed into INSPECTOR_URL, and the project it makes. Sends nothing.
const project = ref('shop')
const parts = computed(() => urlParts(project.value))
const projects = computed(() => projectsAfter(project.value))
const inputId = useId()

function takeName(event: Event) {
  const input = event.target as HTMLInputElement
  project.value = projectKey(input.value)
  // The same name again renders nothing: the field drops the odd sign itself.
  if (input.value !== project.value) input.value = project.value
}
</script>

<template>
  <div class="address">
    <div>
      <label :for="inputId">Project</label>
      <input :id="inputId" type="text" :value="project" :maxlength="PROJECT_MAX_LENGTH" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="none" @input="takeName">
      <p class="address__url"><span v-for="(part, i) in parts" :key="i" :style="part.color ? { borderColor: part.color } : undefined">{{ part.text }}</span></p>
      <p class="address__key"><template v-for="part in parts" :key="part.meaning"><span v-if="part.meaning"><i :style="{ background: part.color }" />{{ part.meaning }}</span></template></p>
    </div>
    <div class="address__projects" aria-live="polite">
      <p>Projects</p>
      <ul>
        <li v-for="p in projects" :key="p.key" :class="{ 'address__target': p.isTarget }"><span>{{ p.key }}</span><small v-if="p.note">{{ p.note }}</small></li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.address {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 32px;
  align-items: center;
}

.address label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.address input {
  width: 100%;
  max-width: 280px;
  min-height: 46px;
  padding: 0 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  /* 16 px: iOS does not zoom into the field. */
  font-size: 16px;
  font-weight: 500;
  color: var(--text);
}

.address input::placeholder {
  color: theme('colors.on-dark.secondary');
}

.address input:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.address__url {
  margin-top: 22px;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 21px;
  font-weight: 500;
  font-variant-ligatures: none;
  line-height: 1.7;
}

.address__url span {
  padding-bottom: 3px;
  border-bottom: 3px solid transparent;
}

.address__key {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  margin-top: 12px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.address__key span {
  display: inline-flex;
  gap: 8px;
  align-items: center;
}

.address__key i {
  width: 18px;
  height: 3px;
}

/* Two rows high from the start: a name does not move the page. */
.address__projects {
  min-height: 144px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
}

.address__projects p {
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
  color: var(--text-3);
}

.address__projects ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.address__projects li {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 13px 16px;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-2);
}

.address__projects li + li {
  border-top: 1px solid var(--line);
}

.address__projects .address__target {
  background: var(--accent-soft);
  color: var(--text);
}

.address__projects small {
  font-family: "DM Sans", sans-serif;
  font-size: 13px;
  font-weight: 400;
  white-space: nowrap;
}

@media (max-width: 1099px) {
  .address {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 599px) {
  .address__url {
    font-size: 15px;
  }
}
</style>
