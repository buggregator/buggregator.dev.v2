<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import EmailFiles from '~/components/features/email/EmailFiles.vue'
import EmailFrame from '~/components/features/email/EmailFrame.vue'
import EmailNothing from '~/components/features/email/EmailNothing.vue'
import EmailSource from '~/components/features/email/EmailSource.vue'
import type { DemoMail } from '~/data/email-demo'

// One caught mail: on a wide screen and on a phone, its text, source and files.
// The chosen view stays when the visitor opens another mail.
const props = defineProps<{ mail: DemoMail }>()

const VIEWS = ['html', 'text', 'source', 'files'] as const
type View = typeof VIEWS[number]

const view = ref<View>('html')
const { setTabRef, tabindex, onKeydown } = useRovingTabs(VIEWS, view)
const uid = useId()
const labels = computed<Record<View, string>>(() => ({
  html: 'HTML Preview',
  text: 'Text',
  source: 'HTML Source',
  files: props.mail.files.length ? `Attachments ${props.mail.files.length}` : 'Attachments',
}))
// Not the constant itself: in a v-for over a constant Vue never updates v-show.
const panels = computed(() => VIEWS.map(id => ({ id, isOpen: view.value === id })))
</script>

<template>
  <div class="viewer">
    <div class="viewer__top">
      <div class="viewer__tabs" role="tablist" aria-label="Views of the email" @keydown="onKeydown">
        <button
          v-for="id in VIEWS"
          :id="`${uid}-tab-${id}`"
          :key="id"
          :ref="el => setTabRef(id, el)"
          type="button"
          role="tab"
          :aria-selected="view === id"
          :aria-controls="`${uid}-panel-${id}`"
          :tabindex="tabindex(id)"
          @click="view = id"
        >
          {{ labels[id] }}
        </button>
      </div>
      <p>To anna@example.com, not delivered</p>
    </div>
    <div class="viewer__stage" data-theme="dark">
      <div
        v-for="{ id, isOpen } in panels"
        v-show="isOpen"
        :id="`${uid}-panel-${id}`"
        :key="id"
        role="tabpanel"
        class="viewer__panel"
        :aria-labelledby="`${uid}-tab-${id}`"
      >
        <div v-if="id === 'html'" class="viewer__screens">
          <div class="viewer__window">
            <div class="viewer__bar" aria-hidden="true"><i /><i /><i /><span>{{ mail.subject }}</span></div>
            <EmailFrame class="viewer__wide" :html="mail.html" :width="640" :title="`${mail.subject}, wide screen`" />
          </div>
          <div class="viewer__phone">
            <div>
              <p aria-hidden="true"><span>{{ mail.time }}</span><FeatureIcon name="wifi" /></p>
              <EmailFrame class="viewer__narrow" :html="mail.html" :width="375" :title="`${mail.subject}, phone`" />
            </div>
          </div>
        </div>
        <template v-else-if="isOpen">
          <EmailFiles v-if="id === 'files'" :mail="mail" />
          <EmailNothing
            v-else-if="id === 'text' && !mail.text"
            title="This mail has no text version"
            text="Some mail clients and spam filters look at the text part. Send one next to the HTML."
          />
          <div v-else class="viewer__pane" tabindex="0" role="group" :aria-label="id === 'text' ? 'Text version' : 'HTML source'">
            <pre v-if="id === 'text'">{{ mail.text }}</pre>
            <EmailSource v-else :html="mail.html" />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.viewer {
  min-width: 0;
}

.viewer__top {
  display: flex;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.viewer__top p {
  overflow: hidden;
  font-size: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: theme('colors.on-dark.secondary');
}

/* The look of SegmentedButtons, as tabs. */
.viewer__tabs {
  display: inline-flex;
  flex: none;
  gap: 2px;
  padding: 2px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 9px;
  background: theme('colors.landing-deepest');
}

.viewer__tabs button {
  min-height: 32px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  color: theme('colors.on-dark.secondary');
  transition: background-color 150ms ease, color 150ms ease;
}

.viewer__tabs button:hover {
  background: theme('colors.landing-surface');
  color: var(--text);
}

.viewer__tabs button[aria-selected="true"] {
  border-color: var(--line-strong);
  background: var(--surface);
  font-weight: 600;
  color: var(--text);
}

.viewer__tabs button:focus-visible,
.viewer__pane:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.viewer__stage {
  color: var(--text);
}

.viewer__stage,
.viewer__panel {
  height: 570px;
}

.viewer__screens {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 262px;
  gap: 26px;
  align-items: start;
}

.viewer__window {
  height: 570px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  background: #f5f0e6;
  box-shadow: var(--shadow-window);
}

.viewer__bar {
  display: flex;
  gap: 7px;
  align-items: center;
  height: 34px;
  padding: 0 12px;
  background: var(--surface-2);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  color: var(--text-3);
}

.viewer__bar i {
  flex: none;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--line-strong);
}

.viewer__bar span {
  margin-left: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.viewer__wide {
  height: 534px;
}

.viewer__phone {
  padding: 9px;
  border-radius: 44px;
  background: var(--code-bg);
  box-shadow: 0 0 0 1px var(--line-strong), var(--shadow-window);
}

.viewer__phone > div {
  overflow: hidden;
  border-radius: 36px;
  background: #f5f0e6;
}

.viewer__phone p {
  --icon-size: 15px;

  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 38px;
  padding: 4px 22px 0;
  font-size: 13px;
  font-weight: 600;
  color: #22302b;
}

.viewer__narrow {
  height: 514px;
}

.viewer__pane {
  height: 100%;
  overflow: auto;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

.viewer__pane pre {
  margin: 0;
  padding: 22px 24px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  font-variant-ligatures: none;
  line-height: 1.7;
  white-space: pre-wrap;
  color: theme('colors.code.text');
  overflow-wrap: anywhere;
}

@media (max-width: 767px) {
  .viewer__top p {
    display: none;
  }

  .viewer__tabs {
    display: flex;
    flex: 1;
    min-width: 0;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .viewer__tabs button {
    flex: 1 0 auto;
    min-height: 44px;
    padding: 0 10px;
  }

  .viewer__stage,
  .viewer__panel {
    height: auto;
  }

  .viewer__screens {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
  }

  .viewer__window {
    display: none;
  }

  .viewer__phone {
    width: min(100%, 300px);
  }

  .viewer__narrow {
    height: 470px;
  }

  .viewer__pane {
    height: 520px;
  }

  .viewer__pane pre {
    padding: 14px;
    font-size: 12px;
  }
}
</style>
