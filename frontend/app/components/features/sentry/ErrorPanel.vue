<script setup lang="ts">
import CodeLines from './CodeLines.vue'
import CrumbList from './CrumbList.vue'
import { CRUMBS, FRAMES, money, type Crumb } from './checkout-story'

// The error as Buggregator shows it; while the shop waits, what the SDK has
// noted so far. The error keeps its place then: nothing under the panel moves.
defineProps<{
  error: { order: number, total: number, events: number, feedback: string }
  isWaiting: boolean
  elapsed: number
  crumbs: Crumb[]
}>()

// The open frame, one at most.
const openFrame = ref<string | null>(FRAMES[0]!.file)
const toggle = (file: string) => { openFrame.value = openFrame.value === file ? null : file }
</script>

<template>
  <div class="error-panel">
    <div v-if="isWaiting" class="error-panel__layer">
      <p class="error-panel__clock"><strong>{{ elapsed.toFixed(1) }} s</strong>Checkout is waiting for payments.</p>
      <CrumbList title="What the SDK has noted so far" :crumbs="crumbs" />
    </div>
    <div class="error-panel__layer" :class="{ 'error-panel__layer--away': isWaiting }">
      <p class="error-panel__tags">
        <span class="error-panel__tag error-panel__tag--error">error</span>
        <span class="error-panel__tag">php</span>
        <span class="error-panel__tag">POST /api/checkout</span>
        <span class="error-panel__tag">order NW-{{ error.order }}</span>
        <span class="error-panel__tag">{{ money(error.total) }}</span>
        <span class="error-panel__events"><b>{{ error.events }}</b> events in this group</span>
      </p>
      <div class="error-panel__title">
        <h2>App\Payment\PaymentTimeout</h2>
        <p>No answer from payments after 5.00 s</p>
      </div>
      <div v-if="error.feedback" class="error-panel__feedback">
        <b>Anna</b><small>anna@example.com · on /checkout</small>
        <p>{{ error.feedback }}</p>
      </div>
      <div class="error-panel__frames">
        <template v-for="frame in FRAMES" :key="frame.file">
          <button type="button" class="error-panel__frame" :aria-expanded="openFrame === frame.file" @click="toggle(frame.file)">
            {{ frame.file }}<span>{{ frame.call }}</span>
          </button>
          <CodeLines v-if="openFrame === frame.file" :lines="frame.lines" :label="`Code of ${frame.file}`" />
        </template>
      </div>
      <CrumbList title="What happened before it" :crumbs="CRUMBS" />
    </div>
  </div>
</template>

<style scoped>
.error-panel {
  display: grid;
  min-width: 0;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--surface);
  box-shadow: var(--shadow-window);
}

.error-panel__layer {
  display: flex;
  grid-area: 1 / 1;
  flex-direction: column;
  min-width: 0;
}

.error-panel__layer--away {
  visibility: hidden;
}

.error-panel__clock {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  justify-content: center;
  padding: 22px 20px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--text-2);
}

.error-panel__clock strong {
  font-family: "JetBrains Mono", monospace;
  font-size: 34px;
  font-weight: 600;
  line-height: 1;
  color: var(--text);
}

.error-panel__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  align-items: center;
  padding: 14px 20px 0;
}

.error-panel__tag {
  padding: 1px 7px;
  border-radius: 4px;
  background: var(--surface-2);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  color: var(--text-2);
}

.error-panel__tag--error {
  background: var(--err-bg);
  color: var(--err);
}

.error-panel__events {
  margin-left: auto;
  font-size: 13px;
  color: var(--text-3);
}

.error-panel__events b {
  font-weight: 600;
  color: var(--text);
}

.error-panel__title {
  padding: 10px 20px 14px;
  border-bottom: 1px solid var(--line);
}

.error-panel__title h2 {
  overflow-wrap: anywhere;
  font-size: 19px;
  font-weight: 600;
  line-height: 1.35;
}

.error-panel__title p {
  margin-top: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--text-2);
}

.error-panel__feedback {
  margin: 14px 20px 0;
  padding: 11px 14px;
  border: 1px solid var(--info-line);
  border-radius: 9px;
  background: var(--info-bg);
  font-size: 14.5px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.error-panel__feedback b {
  font-weight: 600;
}

.error-panel__feedback small {
  margin-left: 8px;
  font-size: 13px;
  color: var(--text-2);
}

.error-panel__frames {
  margin: 14px 20px 0;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 9px;
}

.error-panel__frame {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 38px;
  padding: 8px 14px;
  border-top: 1px solid var(--line);
  background: var(--surface-2);
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  font-variant-ligatures: none;
  line-height: 1.5;
  text-align: left;
  color: var(--link);
}

.error-panel__frame:first-child {
  border-top: 0;
}

.error-panel__frame:hover {
  background: var(--surface-2);
}

.error-panel__frame:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: -3px;
}

.error-panel__frame span {
  font-size: 12.5px;
  font-weight: 400;
  color: var(--text-3);
}

@media (max-width: 639px) {
  .error-panel__tags {
    padding: 14px 14px 0;
  }

  .error-panel__events {
    margin-left: 0;
  }

  .error-panel__title {
    padding: 10px 14px 14px;
  }

  .error-panel__feedback,
  .error-panel__frames {
    margin: 14px 14px 0;
  }

  .error-panel__frame {
    min-height: 44px;
  }
}
</style>
