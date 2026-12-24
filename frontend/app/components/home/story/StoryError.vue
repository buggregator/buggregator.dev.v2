<script setup lang="ts">
// Step 1: the exception, down to the line that marks the order as failed.
const CODE = [
  { n: 61, text: '    return $this->http->post(\'/charges\', $order->toCharge(), timeout: 5.0);' },
  { n: 62, text: '} catch (ConnectTimeout $e) {' },
  { n: 63, text: '    $order->markAs(\'payment_failed\');', look: 'is-marked' },
  { n: 64, text: '    throw new PaymentTimeout(\'No answer from payments after 5.00 s\');', look: 'is-thrown' },
  { n: 65, text: '}' },
]
</script>

<template>
  <div class="story-app">
    <div class="story-app__head">
      <span class="home-tag home-tag--error">Error</span><span class="home-tag">POST /api/checkout</span><span class="home-tag">checkout</span>
    </div>
    <p class="story-error__type">App\Payment\PaymentTimeout</p>
    <p class="story-error__message">No answer from payments after 5.00 s</p>
    <p class="story-app__file">src/Payment/PaymentClient.php:64</p>
    <div class="story-error__code" tabindex="0" role="group" aria-label="src/Payment/PaymentClient.php">
      <p v-for="line in CODE" :key="line.n" :class="line.look"><span>{{ line.n }}</span>{{ line.text }}</p>
    </div>
  </div>
</template>

<style scoped>
.story-error__type {
  margin-top: 12px;
  font-size: 20px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.story-error__message {
  margin-top: 4px;
  font-family: var(--font-mono);
  font-size: 14px;
  color: #d1d5db;
}

.story-error__code {
  margin: 8px -20px -18px;
  padding: 10px 0;
  overflow-x: auto;
  font-family: var(--font-mono);
  font-size: 13px;
  font-variant-ligatures: none;
  line-height: 1.9;
  color: var(--app-dim);
  background: var(--code-bg);
}

.story-error__code p {
  width: max-content;
  min-width: 100%;
  padding: 0 20px;
  white-space: pre;
}

.story-error__code span {
  margin-right: 14px;
}

.story-error__code .is-marked {
  color: #fff;
}

.story-error__code .is-thrown {
  color: #fff;
  background: rgba(251, 113, 133, 0.2);
}

@media (max-width: 767px) {
  .story-error__code {
    margin: 8px -14px -14px;
    font-size: 12px;
  }

  .story-error__code p {
    padding: 0 14px;
  }
}
</style>
