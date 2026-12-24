<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import McpProof from '~/components/features/mcp/McpProof.vue'
import McpTerminal from '~/components/features/mcp/McpTerminal.vue'
import { CODE_ONLY, WITH_EVENTS, type EvidenceId } from '~/data/mcp-demo'

// The hero of /features/mcp-api: an answer of the assistant, and next to it
// the proof of the claim the visitor picks. «Code only» is the answer of the
// same assistant that has no events to read.
const hasEvents = ref(true)
const run = computed(() => (hasEvents.value ? WITH_EVENTS : CODE_ONLY))
const evidence = ref<EvidenceId>(WITH_EVENTS.first)
const proof = ref<HTMLElement | null>(null)

watch(run, ({ first }) => { evidence.value = first })

async function show(id: EvidenceId) {
  evidence.value = id
  await nextTick()
  // The proof stands below the terminal there and may be off screen. It is
  // taller than a phone: go to its last marked line.
  if (!window.matchMedia('(max-width: 899px)').matches) return
  const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const marked = proof.value?.querySelectorAll('.proof__entry--marked, .proof__line--marked')
  // Not `auto`: that is the smooth scroll of <html>.
  ;([...marked ?? []].at(-1) ?? proof.value)?.scrollIntoView({ block: 'nearest', behavior: isCalm ? 'instant' : 'smooth' })
}
</script>

<template>
  <section class="mcp-hero">
    <div class="mcp-hero__wrap">
      <FeatureIntro
        feature="mcp"
        layout="row"
        title="Stop pasting stack traces into your AI assistant"
        text="Over MCP, Claude Code, Cursor and others read Buggregator themselves: errors, logs, traces, mail, HTTP calls. Ask what happened, and check every claim against the events."
      />
      <div class="mcp-hero__stage">
        <McpTerminal v-model:has-events="hasEvents" :run="run" :evidence="evidence" @show="show" />
        <div id="evidence" ref="proof" class="mcp-hero__proof">
          <McpProof :evidence="evidence" :has-events="hasEvents" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.mcp-hero {
  /* The app's own dark surfaces, and the mark of a proof: the same on /features/llm-calls. */
  --mcp-line: #374151;
  --mcp-muted: #aab2bf;
  --mcp-mark: #fbbf24;
  --mcp-on-mark: #1a1300;

  padding: 108px 0 72px;
  background: radial-gradient(ellipse 50% 50% at 75% 40%, rgba(74, 222, 128, 0.05), transparent 70%) theme('colors.landing-deepest');
}

.mcp-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.mcp-hero__stage {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
  gap: 28px;
  align-items: start;
  margin-top: 30px;
}

.mcp-hero__proof {
  scroll-margin: 80px 0 16px;
}

@media (max-width: 1199px) {
  .mcp-hero__stage {
    gap: 18px;
  }
}

@media (max-width: 899px) {
  .mcp-hero__stage {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .mcp-hero {
    padding-top: 92px;
  }

  .mcp-hero__wrap {
    padding: 0 16px;
  }
}
</style>
