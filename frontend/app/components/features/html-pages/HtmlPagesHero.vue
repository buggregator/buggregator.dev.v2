<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { PAGE_EXAMPLES, type ExampleId, type PageView } from '~/data/html-pages-demo'
import PageShown from './PageShown.vue'
import { usePagePreview } from './usePagePreview'

// The hero of /features/html-pages: the visitor's HTML on the left, the page
// Buggregator makes of it on the right.
const EXAMPLES = PAGE_EXAMPLES.map(({ id, label }) => ({ value: id, label }))
const VIEWS: Array<{ value: PageView, label: string }> = [{ value: 'open', label: 'Opened' }, { value: 'feed', label: 'In the feed' }]

const { source, drawn, view, example, answer, isTaken, title, size, cardText, says, type } = usePagePreview()

const field = ref<HTMLTextAreaElement | null>(null)

function choose(id: ExampleId | null) {
  example.value = id
  if (field.value) field.value.scrollTop = 0
}
</script>

<template>
  <section class="html-hero">
    <div class="html-hero__wrap">
      <FeatureIntro
        class="html-hero__intro"
        feature="htmlPages"
        title="Send your own HTML, see it as a page"
        text="A night report, a test run, the result of an import: one POST, and it stands next to your errors and logs, with its own style and its own script. Change the page and look."
        layout="row"
        app-href="#screen"
      />
      <div class="html-hero__box">
        <div class="html-hero__side">
          <div class="html-hero__bar">
            <h2>You send</h2>
            <SegmentedButtons :model-value="example" :options="EXAMPLES" label="Examples" tone="app" @update:model-value="choose" />
          </div>
          <textarea
            ref="field"
            :value="source"
            aria-label="HTML of the page"
            spellcheck="false"
            autocapitalize="off"
            autocomplete="off"
            @input="type(($event.target as HTMLTextAreaElement).value)"
          />
          <p class="html-hero__answer">
            POST /html/northwind → <span aria-live="polite"><b :class="{ 'is-refused': !isTaken }">{{ answer.status }}</b> {{ answer.text }}</span>
          </p>
        </div>
        <div class="html-hero__side html-hero__side--page">
          <div class="html-hero__bar">
            <h2>Buggregator shows</h2>
            <SegmentedButtons v-model="view" :options="VIEWS" label="View" tone="app" />
          </div>
          <PageShown v-model:view="view" :html="isTaken ? drawn : ''" :title="title" :size="size" :card-text="cardText" />
        </div>
        <p class="html-hero__says" aria-live="polite">{{ says }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.html-hero {
  padding: 92px 0 56px;
  background: radial-gradient(ellipse 45% 60% at 75% 45%, rgba(251, 191, 36, 0.05), transparent 70%) theme('colors.landing-deepest');
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.html-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.html-hero__intro {
  --title-width: 22em;
  --intro-title-margin: 10px 0 8px;

  margin-bottom: 18px;
}

.html-hero__box {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid #374151;
  border-radius: 14px;
  background: #111827;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
}

.html-hero__side {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.html-hero__side--page {
  border-left: 1px solid #374151;
}

.html-hero__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  min-height: 54px;
  padding: 8px 14px 8px 18px;
  border-bottom: 1px solid #374151;
  background: #1f2937;
}

.html-hero__bar h2 {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
}

.html-hero__side textarea {
  display: block;
  flex: none;
  width: 100%;
  height: 452px;
  padding: 14px 18px;
  overflow: auto;
  border: 0;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.62;
  color: #e5e7eb;
  white-space: pre;
  resize: none;
  tab-size: 2;
  scrollbar-width: thin;
  scrollbar-color: theme('colors.landing-border-hover') transparent;
}

.html-hero__side textarea:focus {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.html-hero__answer {
  flex: 1;
  min-height: 46px;
  padding: 10px 18px;
  border-top: 1px solid #374151;
  background: #0f1623;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  line-height: 1.7;
  color: #9ca3af;
  overflow-wrap: anywhere;
}

.html-hero__answer b {
  font-weight: 600;
  color: #4ade80;
}

.html-hero__answer .is-refused {
  color: #fb7185;
}

.html-hero__says {
  grid-column: 1 / -1;
  min-height: 50px;
  padding: 12px 18px;
  border-top: 1px solid #374151;
  background: theme('colors.landing-surface');
  font-size: 16px;
  font-weight: 500;
  line-height: 1.5;
}

@media (max-width: 899px) {
  .html-hero__box {
    grid-template-columns: minmax(0, 1fr);
  }

  /* The page comes first: the result is in view, the text is below it. */
  .html-hero__side--page {
    order: -1;
    border-left: 0;
    border-bottom: 1px solid #374151;
  }

  .html-hero__side textarea {
    height: 300px;
  }
}

@media (max-width: 767px) {
  .html-hero {
    padding-top: 82px;
  }

  .html-hero__wrap {
    padding: 0 16px;
  }

  .html-hero__box {
    margin: 0 -8px;
  }

  .html-hero__bar {
    padding: 8px 12px;
  }

  .html-hero__bar :deep(.segments) {
    width: 100%;
  }

  .html-hero__bar :deep(.segments__button) {
    flex: 1;
    padding: 0 6px;
  }

  /* 16 px: iOS does not zoom into the field. */
  .html-hero__side textarea {
    padding: 12px;
    font-size: 16px;
    line-height: 1.5;
  }

  .html-hero__answer {
    padding: 9px 12px;
  }

  .html-hero__says {
    padding: 12px;
    font-size: 15px;
  }
}
</style>
