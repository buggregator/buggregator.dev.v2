<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { PAGE_EXAMPLES, type ExampleId, type PageView } from '~/data/html-pages-demo'
import HtmlField from './HtmlField.vue'
import PageShown from './PageShown.vue'
import { usePagePreview } from './usePagePreview'

// The hero of /features/html-pages: the visitor's HTML on the left, the page
// Buggregator makes of it on the right.
const EXAMPLES = PAGE_EXAMPLES.map(({ id, label }) => ({ value: id, label }))
const VIEWS: Array<{ value: PageView, label: string }> = [{ value: 'open', label: 'Opened' }, { value: 'feed', label: 'In the feed' }]

const { source, drawn, view, example, answer, isTaken, title, size, cardText, says, type } = usePagePreview()

const field = ref<InstanceType<typeof HtmlField> | null>(null)

function choose(id: ExampleId | null) {
  example.value = id
  field.value?.toTop()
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
      />
      <div class="html-hero__box" data-theme="dark">
        <div class="html-hero__side">
          <div class="html-hero__bar">
            <h2>You send</h2>
            <SegmentedButtons :model-value="example" :options="EXAMPLES" label="Examples" tone="app" @update:model-value="choose" />
          </div>
          <HtmlField ref="field" :model-value="source" label="HTML of the page" @update:model-value="type" />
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
  padding: var(--feature-hero-top) 0 56px;
  font-family: "DM Sans", sans-serif;
  color: var(--text);
}

.html-hero__wrap {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 32px;
}

.html-hero__intro {
  --title-width: 22em;
  --intro-title-gap: 8px;

  margin-bottom: 18px;
}

.html-hero__box {
  color: var(--text);
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--bg);
  box-shadow: var(--shadow-window);
}

.html-hero__side {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.html-hero__side--page {
  border-left: 1px solid var(--line);
}

.html-hero__bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  min-height: 54px;
  padding: 8px 14px 8px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}

.html-hero__bar h2 {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
}

.html-hero__answer {
  flex: 1;
  min-height: 46px;
  padding: 10px 18px;
  border-top: 1px solid var(--line);
  background: var(--code-bg);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-3);
  overflow-wrap: anywhere;
}

.html-hero__answer b {
  font-weight: 600;
  color: theme('colors.ok.DEFAULT');
}

.html-hero__answer .is-refused {
  color: theme('colors.err.DEFAULT');
}

.html-hero__says {
  grid-column: 1 / -1;
  min-height: 50px;
  padding: 12px 18px;
  border-top: 1px solid var(--line);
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
    border-bottom: 1px solid var(--line);
  }
}

@media (max-width: 767px) {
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

  .html-hero__answer {
    padding: 9px 12px;
  }

  .html-hero__says {
    padding: 12px;
    font-size: 15px;
  }
}
</style>
