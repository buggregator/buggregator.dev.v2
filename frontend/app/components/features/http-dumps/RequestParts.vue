<script setup lang="ts">
import { RETURN_BYTES, RETURN_PARTS, type RequestPartId } from '~/data/http-dumps-demo'

// The bytes of one request and its parts as Buggregator shows them. A row
// marks its bytes, the bytes mark their row.
const active = ref<RequestPartId>('photo')
const bytes = ref<HTMLElement | null>(null)

async function show(id: RequestPartId | undefined) {
  if (!id || id === active.value) return
  active.value = id
  await nextTick()
  // On a narrow screen the bytes are a small window over the rows.
  const box = bytes.value
  const marked = box?.querySelector('mark')
  if (!box || !marked || box.scrollHeight <= box.clientHeight) return
  box.scrollTop += marked.getBoundingClientRect().top - box.getBoundingClientRect().top - 60
}
</script>

<template>
  <div class="parts">
    <pre ref="bytes" class="parts__bytes" tabindex="0" aria-label="The request as it was sent"><component :is="piece.part === active ? 'mark' : 'span'" v-for="(piece, i) in RETURN_BYTES" :key="i" :class="{ 'parts__piece': piece.part }" @mouseenter="show(piece.part)">{{ piece.text }}</component></pre>
    <div class="parts__groups">
      <div v-for="group in RETURN_PARTS" :key="group.title" class="parts__group">
        <h3>{{ group.title }}</h3>
        <button
          v-for="part in group.parts"
          :key="part.id"
          type="button"
          class="parts__row"
          :class="{ 'parts__row--long': part.isLong, 'parts__row--file': part.image }"
          :aria-pressed="active === part.id"
          @click="show(part.id)"
          @focus="show(part.id)"
          @mouseenter="show(part.id)"
        >
          <img v-if="part.image" :src="part.image.src" :width="part.image.width" :height="part.image.height" :alt="part.image.alt" loading="lazy" decoding="async">
          <span class="parts__name">{{ part.name }}</span><span class="parts__value">{{ part.value }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.parts {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 28px;
}

.parts__bytes {
  margin: 0;
  padding: 18px;
  overflow: auto;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.72;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
  color: theme('colors.code.comment');
}

.parts__piece {
  border-radius: 4px;
  color: theme('colors.code.text');
}

.parts__bytes mark {
  background: var(--info-bg);
  box-shadow: 0 0 0 3px var(--info-bg);
  color: var(--text);
}

.parts__groups {
  display: grid;
  gap: 14px;
  align-content: start;
}

.parts__group {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-deepest');
}

.parts__group h3 {
  padding: 10px 14px 6px;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.35;
  color: theme('colors.on-dark.secondary');
}

.parts__row {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr);
  gap: 12px;
  width: 100%;
  min-height: 34px;
  padding: 7px 14px;
  border-top: 1px solid theme('colors.landing-border');
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  line-height: 1.45;
  text-align: left;
}

.parts__row:hover {
  background: theme('colors.landing-elevated');
}

.parts__row[aria-pressed="true"] {
  background: linear-gradient(var(--link), var(--link)) 0 50% / 3px calc(100% - 20px) no-repeat, var(--info-bg);
}

.parts__row:focus-visible,
.parts__bytes:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.parts__name {
  color: theme('colors.on-dark.secondary');
}

.parts__value {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.parts__row--file {
  gap: 0 12px;
}

.parts__row--file img {
  grid-row: 1 / 3;
  width: 110px;
  height: 83px;
  border-radius: 6px;
}

.parts__row--file .parts__name {
  align-self: end;
  font-weight: 500;
  color: var(--text);
}

.parts__row--file .parts__value {
  font-family: "DM Sans", sans-serif;
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

/* The bytes stay in view over the rows and scroll to the marked part. */
@media (max-width: 899px) {
  .parts {
    grid-template-columns: minmax(0, 1fr);
  }

  .parts__bytes {
    position: sticky;
    top: 76px;
    z-index: 2;
    max-height: 232px;
    box-shadow: 0 14px 24px var(--bg);
  }
}

/* As in the app on a phone: the name over the value; short ones stand side by side. */
@media (max-width: 767px) {
  .parts__bytes {
    padding: 14px;
    font-size: 12px;
  }

  .parts__group {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .parts__group h3,
  .parts__row--long,
  .parts__row--file {
    grid-column: 1 / -1;
  }

  .parts__row {
    gap: 0;
    min-height: 44px;
    padding: 5px 14px;
    font-size: 13px;
  }

  .parts__row:not(.parts__row--file) {
    grid-template-columns: minmax(0, 1fr);
  }

  .parts__row--file {
    column-gap: 12px;
  }
}
</style>
