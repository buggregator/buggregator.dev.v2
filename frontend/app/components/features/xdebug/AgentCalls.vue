<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// The agent log of a real session on 2.23.0: six MCP calls, their arguments
// and what came back.
const CALLS = [
  { tool: 'xdebug_wait', result: 'Cart.php:15' },
  { tool: 'xdebug_property', args: '$prices', result: 'array(3)', candle: '1000' },
  { tool: 'xdebug_step', args: 'step_over', result: 'Cart.php:16' },
  { tool: 'xdebug_step', args: 'step_over', result: 'Cart.php:17' },
  { tool: 'xdebug_property', args: '$prices', result: 'array(3)', candle: '2800' },
  { tool: 'xdebug_stop', args: 'detach', result: 'ended: detached' },
]
</script>

<template>
  <div class="agent">
    <p class="agent__question"><span>You ask</span>Order NW-20418 should cost 84.50. Checkout says 116.50. Set a breakpoint in Cart.php and find out why.</p>
    <ol>
      <li v-for="(call, i) in CALLS" :key="i">
        <FeatureIcon name="agent" />
        <div>
          <code>{{ call.tool }}</code> <span class="agent__args">{{ call.args }}</span>
          <p>14:44:50 · {{ call.result }}</p>
          <p v-if="call.candle" class="agent__value">Beeswax candle: <b>{{ call.candle }}</b></p>
        </div>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.agent__question {
  max-width: 52em;
  padding: 12px 16px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.landing-base');
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.code.text');
}

.agent__question span {
  display: block;
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

.agent ol {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px 24px;
  margin: 18px 0;
  padding: 0;
  list-style: none;
}

.agent li {
  --icon-size: 18px;

  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  gap: 10px;
}

.agent li .feature-icon {
  margin-top: 3px;
  color: var(--code-num);
}

.agent li code,
.agent__args,
.agent li .agent__value {
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  color: var(--text-2);
}

.agent li code {
  font-size: 13px;
  color: var(--text);
}

.agent li p {
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

.agent__value b {
  font-weight: 500;
  color: var(--text);
}

@media (max-width: 1199px) {
  .agent ol {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .agent ol {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
