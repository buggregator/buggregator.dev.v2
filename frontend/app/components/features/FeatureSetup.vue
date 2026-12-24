<script setup lang="ts">
import CodeText from '~/components/ui/CodeText.vue'
import BinaryInstall from '~/components/ui/BinaryInstall.vue'
import InstallPlatformsNote from '~/components/ui/InstallPlatformsNote.vue'

// A tab with `binary: true` shows the per-platform binary commands
// (BinaryInstall) instead of `code`. `note` on a tab shows under the code
// while that tab is active; `link` on a tab shows after its note;
// `shortLabel` replaces the label on phones.
type StepTab = { id: string; label: string; shortLabel?: string; code?: string; binary?: boolean; note?: string; link?: { href: string; label: string } }

const props = defineProps<{
  steps: Array<{
    title: string
    description: string
    code?: string
    language?: string
    tabs?: StepTab[]
    note?: string
  }>
}>()

const imageTag = useServerImageTag()

// Track active tab per step
const activeTabs = ref<Record<number, string>>({})

function getActiveTab(stepIndex: number, tabs: StepTab[]): string {
  const saved = activeTabs.value[stepIndex]
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  return saved !== undefined ? saved : tabs[0]!.id
}

function setActiveTab(stepIndex: number, tabId: string) {
  activeTabs.value = { ...activeTabs.value, [stepIndex]: tabId }
}

function getActiveCode(stepIndex: number, step: typeof props.steps[number]): string {
  if (step.code) return step.code
  const tabs = step.tabs
  if (!tabs || tabs.length === 0) return ''
  const activeId = getActiveTab(stepIndex, tabs)
  const found = tabs.find(t => t.id === activeId)
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  return (found ? found.code : tabs[0]!.code) ?? ''
}

function getActiveNote(stepIndex: number, step: typeof props.steps[number]): string | undefined {
  if (!step.tabs) return undefined
  const activeId = getActiveTab(stepIndex, step.tabs)
  return step.tabs.find(t => t.id === activeId)?.note
}

function isBinaryTabActive(stepIndex: number, step: typeof props.steps[number]): boolean {
  if (!step.tabs) return false
  const activeId = getActiveTab(stepIndex, step.tabs)
  return step.tabs.some(t => t.id === activeId && t.binary)
}

const hasBinaryTab = (step: typeof props.steps[number]) => step.tabs?.some(t => t.binary) ?? false

function getActiveLink(stepIndex: number, step: typeof props.steps[number]): StepTab['link'] {
  if (!step.tabs) return undefined
  const activeId = getActiveTab(stepIndex, step.tabs)
  return step.tabs.find(t => t.id === activeId)?.link
}

// Copy
const copiedStep = ref<number | null>(null)

const { trackEvent } = useGtag()

async function copyCode(stepIndex: number, code: string) {
  try {
    await navigator.clipboard.writeText(code)
    trackEvent('copy_install_command', { cta_location: 'feature_setup', step: stepIndex + 1 })
    copiedStep.value = stepIndex
    setTimeout(() => { copiedStep.value = null }, 2000)
  } catch { /* ignore */ }
}
</script>

<template>
  <section class="py-20 lg:py-28 bg-section-dark">
    <div class="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-14">
        <h2 class="text-section font-bold text-white mb-3 font-sans">Setup in 60 seconds</h2>
        <p class="text-lg text-on-dark-secondary font-sans">No registration. No account. Start it and point your app at it.</p>
      </div>

      <div class="space-y-0">
        <div v-for="(step, i) in steps" :key="i" class="relative flex gap-6 lg:gap-10">
          <!-- Left: number + connector -->
          <div class="flex flex-col items-center shrink-0">
            <div class="w-10 h-10 rounded-full bg-accent-strong flex items-center justify-center text-white font-semibold text-lg font-sans shrink-0">
              {{ i + 1 }}
            </div>
            <div v-if="i < steps.length - 1" class="w-0.5 flex-1 bg-landing-border-subtle mt-3" />
          </div>

          <!-- Right: content -->
          <div class="flex-1 min-w-0 pb-14 lg:pb-18">
            <h3 class="font-sans text-xl font-semibold text-white mb-2">{{ step.title }}</h3>
            <p class="font-sans text-base text-on-dark-secondary leading-relaxed mb-4">{{ step.description }}</p>

            <!-- Code block -->
            <div v-if="step.code || step.tabs" class="rounded-xl border border-code-border overflow-hidden">
              <!-- Tabs (if multiple) -->
              <div v-if="step.tabs" class="flex gap-1 bg-code-bg px-2 pt-2 border-b border-code-border overflow-x-auto">
                <button
                  v-for="tab in step.tabs"
                  :key="tab.id"
                  class="min-h-[44px] px-3 py-1.5 font-mono text-xs transition-colors duration-150 border-b-2 rounded-t-md whitespace-nowrap"
                  :class="getActiveTab(i, step.tabs!) === tab.id
                    ? 'text-code-text bg-[rgba(255,255,255,0.04)] border-accent'
                    : 'text-[#8b949e] border-transparent hover:text-code-text'"
                  :aria-pressed="getActiveTab(i, step.tabs!) === tab.id"
                  @click="setActiveTab(i, tab.id)"
                >
                  <template v-if="tab.shortLabel">
                    <span class="sm:hidden">{{ tab.shortLabel }}</span>
                    <span class="hidden sm:inline">{{ tab.label }}</span>
                  </template>
                  <template v-else>{{ tab.label }}</template>
                </button>
              </div>

              <div v-if="isBinaryTabActive(i, step)" class="bg-code-bg p-4">
                <BinaryInstall bare cta-location="feature_setup" />
              </div>
              <div v-else class="bg-code-bg p-4 font-mono text-xs leading-relaxed relative overflow-x-auto">
                <pre class="text-code-text whitespace-pre"><template
                  v-for="(line, li) in getActiveCode(i, step).replace(/{imageTag}/g, imageTag).split('\n')"
                  :key="li"
                ><template v-if="line.startsWith('#')"><span class="text-code-comment">{{ line }}</span>
</template><template v-else-if="line.startsWith('$ ')"><span class="text-code-prompt select-none">$ </span><span class="text-code-text"><CodeText :code="line.slice(2)" lang="sh" /></span>
</template><template v-else-if="/^[A-Za-z_][\w.]*=/.test(line)"><span class="text-code-keyword">{{ line.split('=')[0] }}</span><span class="text-code-text">=</span><span class="text-code-string">{{ line.split('=').slice(1).join('=') }}</span>
</template><template v-else><CodeText :code="line" lang="sh" />
</template></template></pre>

                <!-- Copy button -->
                <ClientOnly>
                  <button
                    class="hit-area absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-md transition-colors duration-150"
                    :class="copiedStep === i
                      ? 'bg-[rgba(34,197,94,0.15)] text-[#22c55e]'
                      : 'bg-[rgba(255,255,255,0.06)] border border-[rgba(255,255,255,0.1)] text-on-dark-muted hover:bg-[rgba(255,255,255,0.12)] hover:text-white'"
                    :aria-label="copiedStep === i ? 'Copied' : 'Copy'"
                    @click="copyCode(i, getActiveCode(i, step).replace(/{imageTag}/g, imageTag))"
                  >
                    <svg v-if="copiedStep !== i" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                </ClientOnly>
              </div>
            </div>
            <p v-if="getActiveNote(i, step)" class="mt-3 font-sans text-sm text-on-dark-secondary leading-relaxed">{{ getActiveNote(i, step) }}</p>
            <a
              v-if="getActiveLink(i, step)"
              :href="getActiveLink(i, step)!.href"
              class="inline-flex items-center min-h-[44px] text-sm text-accent hover:text-accent-hover transition-colors no-underline font-sans"
            >{{ getActiveLink(i, step)!.label }}</a>
            <p v-if="step.note" class="mt-3 font-sans text-sm text-on-dark-secondary leading-relaxed">{{ step.note }}</p>
            <InstallPlatformsNote v-if="hasBinaryTab(step)" class="mt-4" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
