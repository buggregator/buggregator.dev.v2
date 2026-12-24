<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import ChatGrowth from '~/components/features/llm-calls/ChatGrowth.vue'
import ChatList from '~/components/features/llm-calls/ChatList.vue'
import LlmHero from '~/components/features/llm-calls/LlmHero.vue'
import LlmInCode from '~/components/features/llm-calls/LlmInCode.vue'
import ProviderFails from '~/components/features/llm-calls/ProviderFails.vue'
import demoData from '~/data/mocks/llm-calls-feature.json'
import { featureVideosFor } from '~/data/feature-videos'
import type { LlmDemo } from '~/data/llm-calls-demo'

// Design #12110. The page's own ideas: an answer of a bot led back to its
// call, a chat that grows with every question, a provider that fails.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('llm', {
  title: 'See every LLM call your app makes, on your machine — Buggregator',
  description: 'Read what your app sent to OpenAI, Anthropic, Gemini or Ollama: whole chats with prompts, tool calls, errors, retries, tokens and cost. Through a local proxy or your traces. Free and open source.',
  // The numbers in the hero: without it a line of them breaks anew.
  fonts: ['JetBrainsMono-Regular', 'JetBrainsMono-Medium', 'JetBrainsMono-SemiBold'],
})

const hasVideo = featureVideosFor('/features/llm-calls').length > 0
const demo = demoData as unknown as LlmDemo

const steps: FeatureStep[] = [
  {
    title: 'Send the calls through it',
    text: 'In Python give the client a proxy. In Node.js set the variables above.',
    code: {
      id: 'python',
      label: 'Python',
      lang: 'python',
      code: 'http_client=DefaultHttpxClient(proxy=\'http://127.0.0.1:8080\', verify=False)',
    },
  },
  { title: 'Open LLM calls', text: 'The first call is there as soon as the model has answered.' },
]
</script>

<template>
  <div class="llm-page">
    <LlmHero :chat="demo.chat" />

    <FeatureSection
      title="“Thanks!” costs more than the question"
      lead="A model remembers nothing, so the app sends the whole chat again with every message. For Anna’s one word it sent 391 tokens, and 182 for her first question. In a long chat this adds up."
      tone="mid"
    >
      <ChatGrowth :calls="demo.growth" />
    </FeatureSection>

    <FeatureSection
      title="A 3-second timeout that takes 11 seconds"
      lead="The OpenAI SDK for Python tries a failed call twice more by itself. Make the provider fail with a proxy rule, and you see every try."
    >
      <ProviderFails :failures="demo.failures" />
    </FeatureSection>

    <FeatureSection
      title="In your code: a proxy, or the traces you already send"
      lead="The proxy sees any app’s calls without an SDK. If your app sends traces, the calls are picked out of them. Seen both ways, a call is usually one row."
      tone="mid"
    >
      <LlmInCode />
      <h3 class="llm-page__list-title">And the list shows how each chat began and how it ended</h3>
      <ChatList :chats="demo.chats" />
    </FeatureSection>

    <FeatureSection title="The same chat in Buggregator" :width="1100">
      <FeatureVideoBlock feature="llm" />
      <h3 class="llm-page__shot-title" :class="{ 'llm-page__shot-title--under-video': hasVideo }">Click a call to read all it sent: messages, tools and settings</h3>
      <AppShot
        :wide="{ src: '/features/llm-chat.webp', width: 1400, height: 875 }"
        :phone="{ src: '/features/llm-chat-390.webp', width: 780, height: 1560 }"
        alt="A chat in Buggregator 2.23.0: the conversation with its six calls on the left, one call with its tokens and settings on the right"
        address="127.0.0.1:8000/llm-calls"
      />
    </FeatureSection>

    <FeatureSetupSteps
      start-text="Port 8080 is the proxy."
      :ports="[8000, 8080]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/llm-inspector.html', label: 'LLM inspector in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'proxy', text: 'Make the provider slow, or let it fail' },
        { feature: 'traces', text: 'The model call inside the request that made it' },
        { feature: 'mcp', text: 'Your assistant reads these chats too' },
        { feature: 'mock', text: 'Stand in for the APIs your tools call' },
      ]"
    />
  </div>
</template>

<!-- Not an import in the script: that one is missing from the server's HTML. -->
<style src="~/components/features/llm-calls/llm-calls.css"></style>

<style scoped>
.llm-page {
  font-family: "DM Sans", sans-serif;
  color: #fff;
}

.llm-page__list-title,
.llm-page__shot-title {
  margin-bottom: 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.llm-page__list-title,
.llm-page__shot-title--under-video {
  margin-top: 36px;
}
</style>
