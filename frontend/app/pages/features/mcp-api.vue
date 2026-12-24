<script setup lang="ts">
import AppShot from '~/components/features/page/AppShot.vue'
import type { CodeTab } from '~/components/features/page/CodeTabs.vue'
import FeatureRelated from '~/components/features/page/FeatureRelated.vue'
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureSetupSteps, { type FeatureStep } from '~/components/features/page/FeatureSetupSteps.vue'
import FeatureVideoBlock from '~/components/features/page/FeatureVideoBlock.vue'
import { useFeatureHead } from '~/components/features/page/useFeatureHead'
import McpCorrelate from '~/components/features/mcp/McpCorrelate.vue'
import McpHero from '~/components/features/mcp/McpHero.vue'
import McpHttp from '~/components/features/mcp/McpHttp.vue'
import McpQuestions from '~/components/features/mcp/McpQuestions.vue'
import McpTools from '~/components/features/mcp/McpTools.vue'
import { featureVideosFor } from '~/data/feature-videos'
import { MCP_TOOL_AREAS } from '~/data/mcp-tools'
import { countTools, shownAreas } from '~/shared/lib/mcp/tools'

// Design #12110. The page's own ideas: an answer with a proof behind every
// claim, one failure from three starting points, the tools with their switches.
definePageMeta({ layout: 'landing' })
// English only: no /ru or /es copies of this page (they would be duplicates).
defineI18nRoute(false)

useFeatureHead('mcp', {
  title: 'MCP server for errors, logs, traces and mail — Buggregator',
  description: 'Claude Code, Cursor and any MCP client read the errors, logs, traces, mail and HTTP calls of your app from a local server. Read-only if you want. The same data over HTTP. Free and open source.',
})

const toolCount = countTools(shownAreas(MCP_TOOL_AREAS, { isReadOnly: false, hasXdebugProxy: false }))
const hasVideo = featureVideosFor('/features/mcp-api').length > 0

const imageTag = useServerImageTag()
const turnOn = computed<CodeTab[]>(() => [
  { id: 'binary', label: 'Binary', code: 'MCP_ENABLED=true buggregator' },
  {
    id: 'docker',
    label: 'Docker',
    code: `docker run --pull always \\
  -p 127.0.0.1:8000:8000 -p 127.0.0.1:8001:8001 \\
  -e MCP_ENABLED=true -e MCP_TRANSPORT=http -e MCP_ADDR=:8001 \\
  ghcr.io/buggregator/server:${imageTag.value}`,
  },
  { id: 'readonly', label: 'Read-only', code: 'MCP_ENABLED=true MCP_READ_ONLY=true buggregator' },
])

const steps: FeatureStep[] = [
  {
    title: 'Connect your assistant',
    text: 'Any client that speaks MCP works.',
    code: [
      { id: 'claude', label: 'Claude Code', code: 'claude mcp add buggregator -- buggregator mcp' },
      { id: 'claude-docker', label: 'Claude Code, Docker', code: 'claude mcp add --transport http buggregator http://localhost:8001/mcp' },
      { id: 'codex', label: 'Codex', code: 'codex mcp add buggregator -- buggregator mcp' },
      {
        id: 'cursor',
        label: 'Cursor',
        lang: 'js',
        code: `// .cursor/mcp.json
{
  "mcpServers": {
    "buggregator": { "command": "buggregator", "args": ["mcp"] }
  }
}`,
      },
    ],
  },
  { title: 'Ask', text: '“What was the last error, and why did it happen?”' },
]
</script>

<template>
  <div>
    <McpHero />

    <FeatureSection title="Give it one error, and it gets everything around it" tone="mid">
      <template #lead>
        The tool <code>debug_correlate</code> puts all signals of one failure on one time line. Each line says how sure the link is, so the assistant does not blame a neighbour.
      </template>
      <McpCorrelate />
    </FeatureSection>

    <FeatureSection
      :title="`${toolCount} tools by default, and you decide what they may change`"
      lead="Most tools only read. Some change rules, delete events or send a request again. One setting takes all of those away."
    >
      <McpTools />
    </FeatureSection>

    <FeatureSection title="Ask in your own words" lead="The assistant picks the tool. Here is what goes out and what comes back." tone="mid">
      <McpQuestions />
    </FeatureSection>

    <FeatureSection title="No assistant? The same data over HTTP" split>
      <template #lead>
        Scripts and tests read the same events with <code>curl</code>. There is no client to install.
      </template>
      <McpHttp />
      <template #below>
        <h3 class="mcp-shot-title">And you see the same request in Buggregator</h3>
        <AppShot
          :wide="{ src: '/features/mcp-trace.webp', width: 1400, height: 875 }"
          :phone="{ src: '/features/mcp-trace-390.webp', width: 780, height: 1560 }"
          alt="The failed checkout in Buggregator 2.23.0: requests, queries, logs and the error of one trace on one time line"
          address="127.0.0.1:8000/sentry/traces"
        />
      </template>
    </FeatureSection>

    <FeatureSection v-if="hasVideo" title="An assistant at work" tone="mid" :width="1100">
      <FeatureVideoBlock feature="mcp" />
    </FeatureSection>

    <FeatureSetupSteps
      start-title="Turn MCP on"
      start-text="It is off until you say so. On your machine it listens on a Unix socket. In Docker it needs a port: keep it on 127.0.0.1 or set MCP_AUTH_TOKEN."
      :start-tabs="turnOn"
      :ports="[8000, 8001]"
      :steps="steps"
      :docs="{ href: 'https://docs.buggregator.dev/config/mcp.html', label: 'MCP in the documentation' }"
    />

    <FeatureRelated
      :links="[
        { feature: 'requestTimeline', text: 'The time line behind the answer' },
        { feature: 'logs', text: 'Every line the assistant can search' },
        { feature: 'email', text: 'Wait for a mail in a test' },
        { feature: 'xdebug', text: 'Let the assistant step through your code' },
      ]"
    />
  </div>
</template>

<style scoped>
.mcp-shot-title {
  margin: 40px 0 14px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}
</style>
