<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { outlineIcon } from '~/data/feature-icons'
import { compareQueries, EXAMPLES, normalizeSql, type Verdict } from './normalize-sql'

// Two queries and whether the server counts them as one. What the visitor
// types stays in the page and is drawn as text only.
const CROSS = outlineIcon('M18 6l-12 12', 'M6 6l12 12')
const MAX_LENGTH = 300

const ANSWERS: Record<Exclude<Verdict, 'empty'>, { title: string, text: string }> = {
  same: { title: 'One query', text: 'Five of these in one request are an N+1.' },
  capitals: { title: 'Two queries', text: 'Capitals count. An ORM writes them the same way every time.' },
  different: { title: 'Two queries', text: 'Counted apart.' },
}

const first = ref(EXAMPLES[0]!.first)
const second = ref(EXAMPLES[0]!.second)
const fields = [{ label: 'One query', model: first }, { label: 'Another', model: second }]
const uid = useId()

const verdict = computed(() => compareQueries(first.value, second.value))
const answer = computed(() => verdict.value === 'empty' ? null : ANSWERS[verdict.value])
/** The shape in pieces, to mark every `?`. */
const shape = (query: string) => normalizeSql(query).split(/(\?)/).filter(Boolean)

function show(example: typeof EXAMPLES[number]) {
  first.value = example.first
  second.value = example.second
}
</script>

<template>
  <div class="same">
    <div class="same__examples" role="group" aria-label="Examples">
      <button v-for="example in EXAMPLES" :key="example.label" type="button" :aria-pressed="first === example.first && second === example.second" @click="show(example)">{{ example.label }}</button>
    </div>
    <div class="same__pair">
      <div v-for="(field, i) in fields" :key="field.label">
        <label :for="`${uid}-${i}`">{{ field.label }}</label>
        <textarea :id="`${uid}-${i}`" v-model="field.model.value" :maxlength="MAX_LENGTH" spellcheck="false" autocomplete="off" />
        <p><template v-for="(piece, k) in shape(field.model.value)" :key="k"><mark v-if="piece === '?'">?</mark><template v-else>{{ piece }}</template></template><template v-if="!shape(field.model.value).length">—</template></p>
      </div>
    </div>
    <p class="same__answer" :class="`same__answer--${verdict}`" aria-live="polite">
      <template v-if="answer">
        <FeatureIcon v-if="verdict === 'same'" name="check" /><FeatureIcon v-else :svg="CROSS" />{{ answer.title }} <span>{{ answer.text }}</span>
      </template>
      <span v-else>Type two queries.</span>
    </p>
  </div>
</template>

<style scoped>
.same {
  padding: 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.same__examples {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}

.same__examples button {
  min-height: 38px;
  padding: 0 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-base');
  font-size: 14px;
  font-weight: 500;
  color: theme('colors.code.text');
}

.same__examples button:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.same__examples button[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.same__examples button:focus-visible,
.same__pair textarea:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.same__pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.same__pair label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.same__pair textarea {
  display: block;
  width: 100%;
  height: 76px;
  padding: 11px 14px;
  resize: none;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-variant-ligatures: none;
  line-height: 1.55;
  color: #fff;
}

.same__pair p {
  min-height: 46px;
  margin-top: 10px;
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-variant-ligatures: none;
  line-height: 1.6;
  color: theme('colors.code.text');
}

.same__pair mark {
  padding: 0 3px;
  border-radius: 3px;
  background: #1e3a75;
  color: #fff;
}

.same__answer {
  --icon-size: 20px;

  display: flex;
  flex-wrap: wrap;
  gap: 0 10px;
  align-items: center;
  margin-top: 16px;
  padding-top: 18px;
  border-top: 1px solid theme('colors.landing-border');
  font-size: 18px;
  font-weight: 600;
  line-height: 1.6;
  color: #fbbf24;
}

.same__answer--same {
  color: #4ade80;
}

.same__answer span:last-child {
  font-size: 15px;
  font-weight: 400;
  color: theme('colors.code.text');
}

@media (max-width: 767px) {
  .same__examples button {
    min-height: 44px;
  }

  /* Under 16 px iOS zooms the page into a field. */
  .same__pair textarea {
    font-size: 16px;
  }
}

@media (max-width: 639px) {
  .same {
    padding: 16px;
  }

  .same__pair {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
