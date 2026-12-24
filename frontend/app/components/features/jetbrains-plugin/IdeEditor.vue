<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { paymentClient, RETURN_LINE, THROW_LINE, TIMEOUT_LINE } from './ide-code'
import { TIMEOUT } from './payment-run'

// The code in the drawn IDE. The timeout in line 13 is the visitor's; the
// line where the last request ended is marked.
const props = defineProps<{ timeout: number, isBusy: boolean, outcome: 'failed' | 'paid' | null }>()
defineEmits<{ step: [seconds: number] }>()

const lines = computed(() => paymentClient(props.timeout))
const isMin = computed(() => props.isBusy || props.timeout <= TIMEOUT.min)
const isMax = computed(() => props.isBusy || props.timeout >= TIMEOUT.max)

// Lines wider than the editor scroll with the keyboard too.
const box = ref<HTMLElement | null>(null)
const { canScrollLeft, canScrollRight } = useScrollEdges(box)
const isScrollable = computed(() => canScrollLeft.value || canScrollRight.value)
</script>

<template>
  <div class="editor">
    <p class="editor__file"><span><FeatureIcon name="file" />PaymentClient.php</span></p>
    <div ref="box" class="editor__code" role="region" aria-label="Code of PaymentClient.php" :tabindex="isScrollable ? 0 : undefined">
      <div
        v-for="line in lines"
        :key="line.no"
        class="editor__line"
        :class="{
          'editor__line--optional': line.isOptional,
          'editor__line--timeout': line.no === TIMEOUT_LINE,
          'editor__line--failed': line.no === THROW_LINE && outcome === 'failed',
          'editor__line--paid': line.no === RETURN_LINE && outcome === 'paid',
        }"
      >
        <span class="editor__no">{{ line.no }}</span>
        <span><span v-for="(piece, i) in line.pieces" :key="i" :class="piece.kind && `editor__${piece.kind}`">{{ piece.text }}</span><span v-if="line.no === TIMEOUT_LINE" class="editor__argument"><span class="editor__keyword">timeout</span>: <span class="editor__stepper" role="group" aria-label="Timeout in seconds"><button type="button" aria-label="One second less" :aria-disabled="isMin" @click="$emit('step', -1)">−</button><b>{{ timeout.toFixed(1) }}</b><button type="button" aria-label="One second more" :aria-disabled="isMax" @click="$emit('step', 1)">+</button></span>);</span></span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--surface);
}

.editor__file {
  --icon-size: 15px;

  display: flex;
  flex: none;
  height: 38px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
  font-size: 13px;
}

.editor__file > span {
  display: flex;
  gap: 7px;
  align-items: center;
  padding: 0 14px;
  background: var(--surface);
  box-shadow: inset 0 -2px theme('colors.accent.DEFAULT');
  color: var(--text);
}

.editor__code {
  flex: 1;
  min-height: 0;
  padding: 12px 0;
  overflow: auto;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 25px;
  color: theme('colors.code.text');
}

.editor__code:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.editor__line {
  display: grid;
  grid-template-columns: 52px max-content;
  min-width: max-content;
  min-height: 25px;
  padding-right: 16px;
}

.editor__line > span:last-child {
  white-space: pre;
}

.editor__line--timeout {
  background: var(--info-bg);
}

.editor__line--failed {
  background: var(--err-bg);
}

.editor__line--paid {
  background: var(--ok-bg);
}

.editor__no {
  padding-right: 16px;
  text-align: right;
  user-select: none;
  color: var(--text-3);
}

.editor__keyword {
  color: var(--code-key);
}

.editor__string {
  color: var(--code-str);
}

.editor__name {
  color: var(--code-num);
}

.editor__stepper {
  display: inline-flex;
  height: 27px;
  margin: 0 2px;
  overflow: hidden;
  vertical-align: middle;
  border: 1px solid theme('colors.accent.DEFAULT');
  border-radius: 7px;
  background: var(--info-bg);
}

.editor__stepper button {
  width: 27px;
  height: 100%;
  font-size: 15px;
  font-weight: 500;
  line-height: 1;
  color: var(--info);
}

.editor__stepper button:hover {
  background: theme('colors.accent.strong-hover');
  color: var(--text);
}

.editor__stepper button:focus-visible {
  outline: 2px solid #fff;
  outline-offset: -3px;
  border-radius: 6px;
}

.editor__stepper button[aria-disabled="true"] {
  background: none;
  cursor: default;
  color: var(--line-strong);
}

.editor__stepper b {
  min-width: 34px;
  padding: 0 5px;
  border: solid var(--info-line);
  border-width: 0 1px;
  font-weight: 500;
  line-height: 25px;
  text-align: center;
  color: var(--text);
}

@media (max-width: 1199px) {
  .editor__argument {
    display: block;
    padding-left: 12ch;
  }
}

@media (max-width: 767px) {
  .editor__code {
    padding: 8px 0;
    font-size: 12px;
  }

  .editor__line {
    grid-template-columns: 30px max-content;
  }

  .editor__line--optional {
    display: none;
  }

  .editor__line--timeout {
    padding-top: 4px;
  }

  .editor__no {
    padding-right: 9px;
  }

  .editor__argument {
    padding-left: 24px;
  }

  .editor__stepper {
    height: 46px;
    margin: 4px 0;
  }

  .editor__stepper button {
    width: 44px;
  }

  .editor__stepper b {
    line-height: 44px;
  }
}
</style>
