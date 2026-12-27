<script setup lang="ts">
// Server-rendered Markdown of a tip (answer or a section). The HTML is built
// from our own content files by server/lib/tips.ts (raw HTML disabled).
// Clicks are handled here: «Copy» on code blocks, site links via the router
// (links with a target, like screenshots opening full size, stay native).
const props = defineProps<{
  html: string
  lead?: boolean
}>()

const router = useRouter()
const { trackEvent } = useGtag()

async function onClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  const copy = target?.closest<HTMLButtonElement>('button[data-copy]')
  if (copy) {
    // The «$ » prompt is shown but not copied.
    const code = (copy.closest('.tip-code')?.querySelector('pre')?.textContent ?? '').replace(/^\$ /gm, '')
    try {
      await navigator.clipboard.writeText(code)
      trackEvent('copy_tip_code', { tip: router.currentRoute.value.path })
      copy.textContent = 'Copied'
      setTimeout(() => { copy.textContent = 'Copy' }, 2000)
    } catch { /* clipboard blocked: the code stays selectable */ }
    return
  }
  const link = target?.closest<HTMLAnchorElement>('a[href^="/"]:not([target])')
  if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
    e.preventDefault()
    await router.push(link.getAttribute('href')!)
  }
}
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -->
  <div class="tip-prose" :class="{ 'tip-prose-lead': props.lead }" @click="onClick" v-html="html" />
</template>

<style scoped>
.tip-prose {
  font-size: 18px;
  line-height: 1.6;
  color: var(--text-2);
  /* Long URLs and identifiers in the text wrap instead of widening a phone screen. */
  overflow-wrap: anywhere;
}

.tip-prose-lead {
  font-size: 20px;
  line-height: 1.55;
  color: var(--text);
}

.tip-prose :deep(> * + *) { margin-top: 18px; }

.tip-prose :deep(h3) {
  margin-top: 36px;
  font-size: 21px;
  font-weight: 700;
  line-height: 1.3;
  color: var(--text);
}

.tip-prose :deep(h3:first-child) { margin-top: 0; }

.tip-prose :deep(a:not(.tip-shot)) {
  color: var(--link);
  text-decoration: underline 1px;
  text-underline-offset: 4px;
}

.tip-prose :deep(a:not(.tip-shot):hover) { text-decoration-thickness: 2px; }

.tip-prose :deep(a:focus-visible),
.tip-prose :deep(.tip-copy:focus-visible) {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.tip-prose :deep(strong) {
  font-weight: 600;
  color: var(--text);
}

.tip-prose :deep(ul),
.tip-prose :deep(ol) { padding-left: 22px; }
.tip-prose :deep(ul) { list-style: disc; }
.tip-prose :deep(ol) { list-style: decimal; }
.tip-prose :deep(li + li) { margin-top: 6px; }

/* What somebody else said: an agent's answer. */
.tip-prose :deep(blockquote) {
  padding: 18px 22px;
  border-radius: 12px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
}

.tip-prose :deep(blockquote > * + *) { margin-top: 12px; }

.tip-prose :deep(:not(pre) > code) {
  padding: 0.12em 0.4em;
  border-radius: 5px;
  font-family: var(--font-mono);
  font-size: 0.86em;
  font-variant-ligatures: none;
  color: var(--text);
  background: var(--surface-2);
  box-shadow: inset 0 0 0 1px var(--line);
}

.tip-prose :deep(.tip-code) {
  overflow: hidden;
  border-radius: 12px;
  background: var(--code-bg);
  box-shadow: inset 0 0 0 1px var(--line);
}

.tip-prose :deep(.tip-code-head) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 48px;
  padding: 6px 8px 6px 18px;
  border-bottom: 1px solid var(--line);
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--text-3);
}

.tip-prose :deep(.tip-copy) {
  min-width: 44px;
  min-height: 36px;
  padding: 0 12px;
  border-radius: 7px;
  font-family: var(--font-ui);
  font-weight: 500;
  color: var(--text-2);
}

.tip-prose :deep(.tip-copy:hover) {
  color: var(--text);
  background: var(--surface-2);
}

.tip-prose :deep(pre) {
  margin: 0;
  padding: 16px 18px;
  overflow-x: auto;
  overflow-wrap: normal;
  font-family: var(--font-mono);
  font-size: 14.5px;
  font-variant-ligatures: none;
  line-height: 1.7;
  white-space: pre;
  color: var(--code-text);
}

.tip-prose :deep(.tip-c-comment) { color: var(--code-dim); }
.tip-prose :deep(.tip-c-prompt) { color: var(--code-dim); user-select: none; }
.tip-prose :deep(.tip-c-key) { color: var(--code-key); }
.tip-prose :deep(.tip-c-value) { color: var(--code-str); }
.tip-prose :deep(.tip-c-number) { color: var(--code-num); }

.tip-prose :deep(.tip-shot) {
  display: block;
  overflow: hidden;
  border-radius: 14px;
  background: var(--surface);
  box-shadow: 0 0 0 1px var(--line);
}

.tip-prose :deep(.tip-shot:hover) { box-shadow: 0 0 0 2px var(--link); }

.tip-prose :deep(.tip-shot img) {
  display: block;
  width: 100%;
  height: auto;
}

.tip-prose :deep(.tip-shot-hint) { display: none; }

/* Tables (cases, #9860): a reference list of API calls. Scrolls on a phone. */
.tip-prose :deep(table) {
  display: block;
  width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
  font-size: 15.5px;
  overflow-wrap: normal;
}

.tip-prose :deep(th),
.tip-prose :deep(td) {
  padding: 12px 14px;
  border-bottom: 1px solid var(--line);
  text-align: left;
  vertical-align: top;
}

.tip-prose :deep(th) {
  border-color: var(--line-strong);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  color: var(--text-3);
}

.tip-prose :deep(td code) { white-space: nowrap; }

@media (max-width: 767px) {
  .tip-prose { font-size: 17px; }
  .tip-prose-lead { font-size: 18px; }
  .tip-prose :deep(pre) { font-size: 13px; }
  .tip-prose :deep(.tip-copy) { min-height: 44px; }

  /* The shot is ~360 px wide here, small text needs the full-size file. */
  .tip-prose :deep(.tip-shot-hint) {
    display: block;
    padding: 8px 12px;
    border-top: 1px solid var(--line);
    font-size: 14px;
    text-align: center;
    color: var(--text-3);
  }
}
</style>
