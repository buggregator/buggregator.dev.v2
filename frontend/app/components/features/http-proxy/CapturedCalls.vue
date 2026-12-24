<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { ORDER, RULES } from '~/data/proxy-demo'
import { answerText, callRowAt, requestText, scaleAt, scaleTicks, type PaymentRun, type ProxyCall } from '~/shared/lib/proxy/payment-run'

// What Buggregator keeps of the payment: each call on one time axis, and the
// open one as text.
const props = defineProps<{ run: PaymentRun, calls: ProxyCall[], time: number }>()
const open = defineModel<number>('open', { required: true })

const SIDES = [{ value: 'got', label: 'What the app got' }, { value: 'sent', label: 'What it sent' }] as const
const side = ref<'got' | 'sent'>('got')

const did = computed(() => RULES.find(r => r.id === props.run.rule)!.did)
const rows = computed(() => props.calls.map(call => callRowAt(props.run, call, props.time)))
const ticks = computed(() => scaleTicks(scaleAt(props.run, props.time)))
const text = computed(() => {
  const call = props.calls[open.value]
  if (!call) return ''
  return side.value === 'sent' ? requestText(props.run, ORDER) : answerText(props.run, call, props.time)
})
</script>

<template>
  <div class="captured">
    <div class="captured__side">
      <h2 class="captured__title"><FeatureIcon name="http-dump" />The calls of this payment<small>{{ calls.length }} {{ calls.length === 1 ? 'call' : 'calls' }} captured under HTTP dumps</small></h2>
      <div class="captured__calls">
        <button v-for="(row, i) in rows" :key="i" type="button" class="call" :aria-pressed="open === i" @click="open = i">
          <span class="call__line">
            <em>POST</em><em :class="row.tone && `call__status--${row.tone}`">{{ row.status }}</em>
            <span class="call__path">api.payments.example/v1/charges</span>
            <span class="call__rule">{{ did }}</span>
            <span class="call__time">{{ row.time }}</span>
          </span>
          <span class="call__bar"><i :class="row.tone && `call__bar--${row.tone}`" :style="{ left: `${row.left}%`, width: `${row.width}%` }" /></span>
        </button>
      </div>
      <div class="captured__axis" aria-hidden="true">
        <span v-for="tick in ticks" :key="tick.part" :style="{ left: `${tick.part * 100}%` }">{{ tick.label }}</span>
      </div>
    </div>
    <div class="captured__side">
      <SegmentedButtons v-model="side" class="captured__sides" :options="SIDES" label="Side of the call" />
      <pre class="captured__text" tabindex="0" role="region" aria-label="The call as text">{{ text }}</pre>
    </div>
  </div>
</template>

<style scoped>
/* The app's own colours: this part is Buggregator. */
.captured {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  border-top: 1px solid theme('colors.landing-border');
  background: #111827;
}

.captured__side {
  min-width: 0;
  padding: 11px 22px 12px;
}

.captured__side + .captured__side {
  border-left: 1px solid #374151;
}

.captured__title {
  --icon-size: 18px;

  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}

.captured__title small {
  margin-left: auto;
  font-size: 13px;
  font-weight: 400;
  color: #9ca3af;
}

.captured__calls {
  display: grid;
  gap: 6px;
  align-content: start;
  min-height: 110px;
  margin-top: 10px;
}

.call {
  display: block;
  width: 100%;
  min-width: 0;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: #1f2937;
  text-align: left;
  color: #e5e7eb;
}

.call:hover {
  background: #243042;
}

.call[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
}

.call:focus-visible,
.captured__text:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.call__line {
  display: flex;
  gap: 7px;
  align-items: center;
  min-width: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 18px;
}

.call__line em {
  flex: none;
  padding: 0 5px;
  border-radius: 3px;
  background: #374151;
  font-style: normal;
  font-weight: 600;
}

.call__line .call__status--ok { background: rgba(74, 222, 128, 0.15); color: #86efac; }
.call__line .call__status--warn { background: rgba(251, 191, 36, 0.15); color: #fcd34d; }
.call__line .call__status--err { background: rgba(251, 113, 133, 0.15); color: #fda4af; }

.call__path {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #d1d5db;
}

.call__rule {
  flex: none;
  color: #c4b5fd;
}

.call__time {
  flex: none;
  margin-left: auto;
}

.call__bar {
  display: block;
  position: relative;
  height: 6px;
  margin-top: 7px;
  border-radius: 3px;
  background: #374151;
}

.call__bar i {
  display: block;
  position: absolute;
  top: 0;
  bottom: 0;
  min-width: 3px;
  border-radius: 3px;
  background: theme('colors.accent.DEFAULT');
}

.call__bar .call__bar--ok { background: theme('colors.ok.DEFAULT'); }
.call__bar .call__bar--warn { background: theme('colors.warn.DEFAULT'); }
.call__bar .call__bar--err { background: theme('colors.err.DEFAULT'); }

.captured__axis {
  position: relative;
  height: 16px;
  margin: 4px 11px 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 11px;
  line-height: 16px;
  color: #9ca3af;
}

.captured__axis span {
  position: absolute;
  white-space: nowrap;
  transform: translateX(-50%);
}

.captured__axis span:first-child { transform: none; }
.captured__axis span:last-child { transform: translateX(-100%); }

.captured__sides {
  background: #111827;
}

.captured__text {
  height: 134px;
  margin: 0;
  padding-top: 10px;
  overflow: auto;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.62;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: #d1d5db;
}

@media (max-width: 1239px) {
  .captured__side {
    padding-right: 18px;
    padding-left: 18px;
  }
}

@media (max-width: 1023px) {
  .captured {
    grid-template-columns: minmax(0, 1fr);
  }

  .captured__side + .captured__side {
    border-top: 1px solid #374151;
    border-left: 0;
  }
}

@media (max-width: 767px) {
  .captured__side {
    padding: 12px 14px 14px;
  }

  .call {
    min-height: 48px;
  }

  .captured__text {
    font-size: 12px;
  }
}
</style>
