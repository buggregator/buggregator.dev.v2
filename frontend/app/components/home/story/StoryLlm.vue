<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
</script>

<template>
  <!-- Step 6: the assistant of the shop repeats what the order says. -->
  <div class="story-app">
    <div class="story-app__head">
      <span class="home-tag">gpt-4o-mini</span><span class="home-tag">2 calls</span><span class="home-tag">418 / 50 tokens</span><span class="home-tag">$0.0000927</span>
    </div>
    <div class="story-llm">
      <p class="story-llm__customer">Did you take my money for order NW-20418? The mail says the payment failed.</p>
      <div class="story-llm__tool">
        <p><FeatureIcon name="agent" />get_order <span>{"id": "NW-20418"}</span></p>
        <p>{"total": "84.50 EUR", "status": <mark>"payment_failed"</mark>}</p>
      </div>
      <p class="story-llm__model">No. The payment for NW-20418 failed, so nothing was charged. You can pay again with the link in the mail.</p>
    </div>
  </div>
</template>

<style scoped>
.story-llm {
  display: grid;
  gap: 12px;
  margin-top: 16px;
  font-size: 15px;
  line-height: 1.5;
}

.story-llm p {
  overflow-wrap: anywhere;
}

.story-llm__customer,
.story-llm__model {
  max-width: 84%;
  padding: 10px 14px;
  border-radius: 12px;
}

.story-llm__customer {
  justify-self: end;
  border-bottom-right-radius: 3px;
  background: var(--accent-blue-strong-hover);
}

.story-llm__model {
  border: 1px solid var(--app-line);
  border-bottom-left-radius: 3px;
  background: var(--app-bar);
}

.story-llm__tool {
  overflow: hidden;
  border: 1px solid var(--app-line);
  border-radius: 9px;
  font-family: var(--font-mono);
  font-size: 13px;
}

.story-llm__tool p {
  padding: 9px 14px;
}

.story-llm__tool p + p {
  border-top: 1px solid var(--app-line);
  color: #d1d5db;
  background: var(--code-bg);
}

.story-llm__tool .feature-icon {
  margin-right: 9px;
  color: var(--teal);
  vertical-align: -3px;
}

.story-llm__tool span:not(.feature-icon) {
  color: var(--app-dim);
}

.story-llm__tool mark {
  padding: 1px 4px;
  border-radius: 3px;
  color: #fff;
  background: rgba(251, 113, 133, 0.24);
}
</style>
