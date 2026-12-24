<script setup lang="ts">
import HomeWindow from '~/components/home/HomeWindow.vue'
import { codePieces } from '~/shared/lib/code/code-pieces'

// Step 1: the exception, down to the line that throws it.
const FIRST_LINE = 61
const THROWN = 64
const CODE = `    return $this->http->post('/charges', $order->toCharge(), timeout: 5.0);
} catch (ConnectTimeout $e) {
    $order->markAs('payment_failed');
    throw new PaymentTimeout('No answer from payments after 5.00 s');
}`
const lines = CODE.split('\n').map((text, i) => ({ number: FIRST_LINE + i, pieces: codePieces(text, 'php') }))
const COLOUR = { keyword: 'k', string: 's', comment: 'c' } as Record<string, string>
</script>

<template>
  <HomeWindow class="pane" address="src/Payment/PaymentClient.php:64">
    <div class="in">
      <div class="row"><span class="tag err">Error</span><span class="tag">POST /api/checkout</span><span class="tag">checkout</span></div>
      <h4 class="error__type">App\Payment\PaymentTimeout</h4>
      <p class="error__message">No answer from payments after 5.00 s</p>
      <div class="cmd">
        <pre class="code" tabindex="0" aria-label="src/Payment/PaymentClient.php" :style="{ counterReset: `l ${FIRST_LINE - 1}` }"><span v-for="l in lines" :key="l.number" :class="{ hit: l.number === THROWN }"><span v-for="(p, i) in l.pieces" :key="i" :class="p.kind && COLOUR[p.kind]">{{ p.text }}</span></span></pre>
      </div>
    </div>
  </HomeWindow>
</template>

<style scoped>
.error__type {
  margin-top: 16px;
  overflow-wrap: anywhere;
}

.error__message {
  margin-top: 4px;
  color: var(--text-2);
}
</style>
