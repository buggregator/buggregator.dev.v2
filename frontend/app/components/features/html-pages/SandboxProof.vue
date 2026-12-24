<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { ESCAPE_PAGE, ESCAPE_SCRIPT } from '~/data/html-pages-demo'
import PageFrame from './PageFrame.vue'

// A page that tries to get out of the frame, in the visitor's own browser. The
// answer of the API is recorded from 2.23.0: the site asks nothing of the
// visitor's machine.
const API_ANSWER = `HTTP/1.1 403 Forbidden
{"code":"origin_null","error":"not available to pages
 without an origin (sandboxed frames, file://)"}`

const tryCount = ref(0)
</script>

<template>
  <div class="proof">
    <div class="proof__window">
      <div class="proof__bar"><i /><i /><i /><span>live in this page</span></div>
      <PageFrame :key="tryCount" class="proof__frame" :html="ESCAPE_PAGE" view="open" title="A page that tries to get out of its frame" />
    </div>
    <div class="proof__code">
      <h3>What it runs</h3>
      <CodeSample class="proof__sample" :code="ESCAPE_SCRIPT" lang="js" />
      <button type="button" class="proof__again" @click="tryCount++"><FeatureIcon name="refresh" />Try again</button>
      <h3>And if it asks Buggregator’s API</h3>
      <CodeSample class="proof__sample" :code="API_ANSWER" lang="json" />
    </div>
  </div>
</template>

<style scoped>
.proof {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: 28px;
}

.proof__window {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: #161b22;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
}

.proof__bar {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 10px 14px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.proof__bar i {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: theme('colors.landing-border-hover');
}

.proof__bar span {
  margin-left: 4px;
}

.proof__frame {
  flex: 1 0 508px;
}

.proof__code {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.proof__code h3 {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.proof__sample {
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

.proof__again {
  --icon-size: 20px;

  display: inline-flex;
  gap: 8px;
  align-items: center;
  align-self: flex-start;
  min-height: 44px;
  padding: 0 20px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 150ms ease;
}

.proof__again:hover {
  background: theme('colors.landing-elevated');
}

.proof__again:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

@media (max-width: 899px) {
  .proof {
    grid-template-columns: minmax(0, 1fr);
  }

  .proof__frame {
    flex: none;
    height: 500px;
  }
}

@media (max-width: 767px) {
  .proof__frame {
    height: 580px;
  }
}
</style>
