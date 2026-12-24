<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import CodeLines from '~/components/features/sentry/CodeLines.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { refundTimes, type RefundAttempt } from './queue-run'
import { PROVIDER_LINES, REFUND_ERROR, REFUND_JOB, REFUND_LOG } from './queue-story'

// The refund that was refused twice: three attempts on a line, the pauses
// between them to scale, and what each attempt says.
const props = defineProps<{ attempts: RefundAttempt[] }>()

const chosen = ref(0)
const attempt = computed(() => props.attempts[chosen.value]!)

const { total } = refundTimes(props.attempts)
const percent = (seconds: number) => `${(seconds / total * 100).toFixed(2)}%`
const pauses = props.attempts.slice(1).map((next, i) => ({
  left: percent(props.attempts[i]!.started),
  width: percent(next.started - props.attempts[i]!.started),
  text: `${(next.pauseMs! / 1000).toFixed(1)} s`,
}))
</script>

<template>
  <div class="refund">
    <div class="refund__line">
      <div class="refund__track">
        <span v-for="pause in pauses" :key="pause.left" class="refund__pause" :style="{ '--from': pause.left, '--length': pause.width }"><em>{{ pause.text }}</em></span>
        <button
          v-for="(one, i) in attempts"
          :key="one.started"
          type="button"
          class="refund__knot"
          :class="{ 'refund__knot--good': !one.isFailed }"
          :style="{ left: percent(one.started) }"
          :aria-pressed="chosen === i"
          @click="chosen = i"
        >
          <span class="sr-only">Attempt </span><b>{{ i + 1 }}</b><span class="sr-only">: </span><span class="refund__result"><FeatureIcon :name="one.isFailed ? 'times' : 'check'" />{{ one.isFailed ? 'Refused' : 'Paid back' }}</span>
        </button>
      </div>
    </div>
    <div class="refund__boxes">
      <div class="refund__job">
        <div class="refund__file">/app/Jobs/<b>RefundPayment.php</b></div>
        <CodeSample :code="REFUND_JOB" lang="phpFull" />
        <p>Laravel waits 10 s, then 20 s. Both pauses are on the line above, to scale.</p>
      </div>
      <div class="refund__attempt" aria-live="polite">
        <p class="refund__facts">
          <b>Attempt {{ chosen + 1 }}</b>
          <span class="refund__tag" :class="{ 'refund__tag--good': !attempt.isFailed }"><FeatureIcon :name="attempt.isFailed ? 'times' : 'check'" />{{ attempt.isFailed ? 'Failed' : 'Done' }}</span>
          <span>ran {{ attempt.ranMs }} ms</span>
          <span>started {{ attempt.started.toFixed(1) }} s after the click</span>
        </p>
        <template v-if="attempt.isFailed">
          <p class="refund__error"><b>{{ REFUND_ERROR.type }}</b>{{ REFUND_ERROR.text }}</p>
          <div class="refund__code">
            <div class="refund__file">/app/<b>Provider.php</b></div>
            <CodeLines :lines="PROVIDER_LINES" label="The line that threw the error" />
          </div>
        </template>
        <template v-else>
          <p class="refund__error refund__error--none"><b>No error</b>The provider has settled the payment and sends 84.50 EUR back to Anna.</p>
          <div class="refund__code">
            <div class="refund__file">What the worker prints for this attempt</div>
            <CodeSample :code="`App\\Jobs\\RefundPayment ......... ${REFUND_LOG}`" lang="sh" is-wrapped />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.refund__line {
  --knot: 48px;

  padding: 0 46px 0 4px;
}

.refund__track {
  position: relative;
  height: 104px;
}

.refund__track::before {
  content: "";
  position: absolute;
  inset: 27px 0 auto;
  height: 2px;
  background: repeating-linear-gradient(90deg, var(--line-strong) 0 6px, transparent 6px 12px);
}

.refund__pause {
  position: absolute;
  top: 0;
  left: calc(var(--from) + var(--knot));
  display: grid;
  place-items: center;
  width: calc(var(--length) - var(--knot));
  height: 56px;
}

.refund__pause em {
  padding: 0 14px;
  background: theme('colors.landing-base');
  font: 500 26px/1 "JetBrains Mono", monospace;
  letter-spacing: -0.02em;
  color: var(--text-2);
}

.refund__knot {
  position: absolute;
  top: 4px;
  width: var(--knot);
  height: var(--knot);
  border: 2px solid theme('colors.err.DEFAULT');
  border-radius: 50%;
  background: var(--err-bg);
  font-size: 18px;
}

.refund__knot b {
  font-weight: 600;
}

.refund__knot--good {
  border-color: theme('colors.ok.DEFAULT');
  background: var(--ok-bg);
}

.refund__knot:hover {
  filter: brightness(1.25);
}

.refund__knot[aria-pressed="true"] {
  box-shadow: 0 0 0 4px theme('colors.landing-base'), 0 0 0 6px var(--link);
}

.refund__knot:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 8px;
}

.refund__result {
  --icon-size: 15px;

  position: absolute;
  top: 54px;
  left: 50%;
  display: flex;
  gap: 4px;
  align-items: center;
  font-size: 13.5px;
  white-space: nowrap;
  color: theme('colors.err.DEFAULT');
  transform: translateX(-50%);
}

.refund__knot:first-of-type .refund__result {
  left: 0;
  transform: none;
}

.refund__knot--good .refund__result {
  right: 0;
  left: auto;
  color: theme('colors.ok.DEFAULT');
  transform: none;
}

.refund__boxes {
  display: grid;
  grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.refund__job,
.refund__attempt {
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: var(--code-bg);
}

.refund__job > p {
  padding: 0 18px 18px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.refund__file {
  padding: 0 16px;
  border-bottom: 1px solid var(--line);
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  line-height: 38px;
  color: var(--text-2);
}

.refund__file b {
  font-weight: 500;
  color: var(--text);
}

.refund__attempt {
  min-height: 338px;
  padding: 18px 20px;
  background: theme('colors.landing-surface');
}

.refund__facts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  align-items: center;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.refund__facts b {
  font-size: 17px;
  font-weight: 700;
  color: var(--text);
}

.refund__tag {
  --icon-size: 14px;

  display: inline-flex;
  gap: 5px;
  align-items: center;
  padding: 2px 7px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 4px;
  font: 500 12px/18px "JetBrains Mono", monospace;
  color: theme('colors.err.DEFAULT');
}

.refund__tag--good {
  color: theme('colors.ok.DEFAULT');
}

.refund__error {
  margin: 14px 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-variant-ligatures: none;
  line-height: 1.6;
  color: var(--err);
}

.refund__error b {
  display: block;
  font-weight: 500;
  color: theme('colors.err.DEFAULT');
}

.refund__error--none {
  color: var(--text);
}

.refund__error--none b {
  color: theme('colors.ok.DEFAULT');
}

.refund__code {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 9px;
  background: var(--code-bg);
}

/* The error takes two lines here, the good end one: one height for both. */
@media (min-width: 900px) and (max-width: 1023px) {
  .refund__attempt {
    min-height: 386px;
  }
}

@media (max-width: 899px) {
  .refund__boxes {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .refund__line {
    --knot: 44px;

    padding-right: 48px;
  }

  .refund__knot {
    top: 6px;
  }

  .refund__pause em {
    padding: 0 3px;
    font-size: 14px;
    letter-spacing: 0;
  }

  .refund__attempt {
    min-height: 392px;
    padding: 14px;
  }
}
</style>
