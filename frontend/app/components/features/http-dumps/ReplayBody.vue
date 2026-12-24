<script setup lang="ts">
import { WEBHOOK } from '~/data/http-dumps-demo'
import { changedPart, sizeText, visiblePart } from '~/shared/lib/http-dumps/body-text'
import { useWholeOrderLines } from './useWholeOrderLines'

// The body of the replay to type in, its size and what differs from the
// captured one.
const props = defineProps<{ body: string, hasSignature: boolean }>()
const emit = defineEmits<{ edit: [text: string] }>()

const id = useId()
const field = ref<HTMLTextAreaElement | null>(null)
const lineStyle = useWholeOrderLines(field, toRef(props, 'body'))
const size = computed(() => sizeText(props.body, WEBHOOK.body))
const change = computed(() => changedPart(WEBHOOK.body, props.body))
const verb = computed(() => {
  if (!change.value?.removed) return 'Added:'
  return change.value.added ? 'Changed:' : 'Removed:'
})
</script>

<template>
  <div class="replay-body">
    <div class="replay-body__label"><label :for="id">Body: type in it</label><span>{{ size }}</span></div>
    <textarea
      :id="id"
      ref="field"
      :value="body"
      :style="lineStyle"
      :class="{ 'replay-body__field--measured': lineStyle }"
      spellcheck="false"
      autocapitalize="off"
      autocomplete="off"
      maxlength="1000"
      @input="emit('edit', ($event.target as HTMLTextAreaElement).value)"
    />
    <p class="replay-body__change" aria-live="polite">
      <template v-if="change">
        {{ verb }}
        <del v-if="change.removed">{{ visiblePart(change.removed) }}</del>
        <template v-if="change.removed && change.added"> to </template>
        <ins v-if="change.added">{{ visiblePart(change.added) }}</ins>
      </template>
      <template v-else-if="hasSignature">Nothing changed: the same bytes the provider sent.</template>
      <template v-else>The header X-Signature is not sent.</template>
    </p>
  </div>
</template>

<style scoped>
.replay-body {
  padding: 10px 18px 0;
}

.replay-body__label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 13px;
  color: var(--text-3);
}

/* Lines break at any character, spaces included, so that a line is a number of characters (useWholeOrderLines). */
.replay-body textarea {
  display: block;
  width: 100%;
  height: 112px;
  padding: 10px 12px;
  border: 1px solid var(--line-strong);
  border-radius: 8px;
  background: var(--code-bg);
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-variant-ligatures: none;
  line-height: 1.6;
  white-space: break-spaces;
  line-break: anywhere;
  color: var(--text);
  resize: vertical;
}

.replay-body .replay-body__field--measured {
  /* Half a character more, so that rounding never costs the last one. */
  padding-right: calc(100% - 12px - var(--edges) - (var(--columns) + 0.5) * 1ch);
}

.replay-body textarea:hover {
  border-color: var(--line-strong);
}

.replay-body textarea:focus {
  border-color: transparent;
  outline: 3px solid var(--focus);
}

.replay-body__change {
  min-height: 21px;
  margin-top: 8px;
  overflow-wrap: anywhere;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--text-3);
}

.replay-body__change del,
.replay-body__change ins {
  padding: 1px 5px;
  border-radius: 3px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
}

.replay-body__change del {
  background: var(--err-bg);
  color: var(--err);
}

.replay-body__change ins {
  background: var(--ok-bg);
  color: var(--ok);
}

@media (max-width: 767px) {
  .replay-body {
    padding: 10px 14px 0;
  }

  /* 16 px: a smaller field makes iOS zoom the page. High enough for the whole webhook. */
  .replay-body textarea {
    height: 178px;
    font-size: 16px;
  }
}
</style>
