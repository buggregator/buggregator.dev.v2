<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { Tone, WireState } from '~/shared/lib/proxy/payment-run'

// The line between two boxes of the stage: a dot travels with the call, the
// words above and under it say the state. A drawing: the same is told in
// text by the boxes and the calls below. Hidden on narrow screens.
defineProps<{ state: WireState, tone?: Tone, above: string, below: string }>()
</script>

<template>
  <div class="wire" :class="[`wire--${state}`, tone && `wire--${tone}`]" aria-hidden="true">
    <div class="wire__track">
      <span class="wire__words wire__words--above">{{ above }}</span>
      <span class="wire__dot" />
      <FeatureIcon v-if="state === 'cut'" name="times" class="wire__break" />
      <span class="wire__words wire__words--below">{{ below }}</span>
    </div>
  </div>
</template>

<style scoped>
.wire {
  --tone: theme('colors.landing-border-hover');
  --wire-line: theme('colors.landing-border-hover');

  min-width: 0;
  padding-top: 29px;
}

.wire--ok { --tone: theme('colors.ok.DEFAULT'); }
.wire--warn { --tone: theme('colors.warn.DEFAULT'); }
.wire--err { --tone: theme('colors.err.DEFAULT'); }

.wire--go,
.wire--back,
.wire--hold { --wire-line: theme('colors.accent.DEFAULT'); }
.wire--done { --wire-line: var(--tone); }
.wire--cut { --wire-line: theme('colors.err.DEFAULT'); }

.wire__track {
  position: relative;
  height: 224px;
}

.wire__track::before {
  content: "";
  position: absolute;
  top: 50%;
  right: 0;
  left: 0;
  border-top: 2px solid var(--wire-line);
}

.wire--off .wire__track::before {
  border-top-style: dashed;
  opacity: 0.8;
}

.wire--cut .wire__track::before {
  mask: linear-gradient(90deg, #000 34%, transparent 34% 66%, #000 66%);
}

.wire__words {
  position: absolute;
  right: 0;
  left: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 16px;
  text-align: center;
  white-space: nowrap;
  color: theme('colors.on-dark.secondary');
}

.wire__words--above {
  top: calc(50% - 26px);
}

.wire__words--below {
  top: calc(50% + 12px);
  padding: 0 6px;
  white-space: normal;
}

:is(.wire--ok, .wire--warn, .wire--err) .wire__words--below {
  color: var(--tone);
}

.wire__break {
  --icon-size: 22px;

  position: absolute;
  top: 50%;
  left: 50%;
  margin: -11px;
  color: theme('colors.err.DEFAULT');
}

/* As wide as the wire: moved with `transform`, it is no layout shift. */
.wire__dot {
  position: absolute;
  top: 50%;
  right: 0;
  left: 0;
  opacity: 0;
}

.wire__dot::before {
  content: "";
  position: absolute;
  top: -6px;
  left: -6px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: theme('colors.accent.DEFAULT');
  box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.22);
}

.wire--go .wire__dot {
  animation: wire-travel 0.26s linear forwards;
}

.wire--back .wire__dot {
  animation: wire-travel 0.26s linear reverse forwards;
}

.wire--back .wire__dot::before {
  background: var(--tone);
}

.wire--hold .wire__dot {
  opacity: 1;
  transform: translateX(100%);
}

.wire--hold .wire__dot::before {
  animation: wire-pulse 1.4s ease-in-out infinite;
}

@keyframes wire-travel {
  from { opacity: 1; transform: none; }
  to { opacity: 1; transform: translateX(100%); }
}

@keyframes wire-pulse {
  50% { box-shadow: 0 0 0 10px rgba(96, 165, 250, 0); }
}

@media (prefers-reduced-motion: reduce) {
  .wire .wire__dot,
  .wire .wire__dot::before {
    animation: none;
  }
}

@media (max-width: 1023px) {
  .wire {
    display: none;
  }
}
</style>
