<script setup lang="ts">
import HomeWindow from '~/components/home/HomeWindow.vue'
import CodeRows from '~/components/ui/CodeRows.vue'
import { codeRows } from '~/shared/lib/code/code-pieces'

// Step 1: the exception, down to the line that throws it.
const FIRST_LINE = 61
const THROWN = 64
const CODE = `    return $this->http->post('/charges', $order->toCharge(), timeout: 5.0);
} catch (ConnectTimeout $e) {
    $order->markAs('payment_failed');
    throw new PaymentTimeout('No answer from payments after 5.00 s');
}`
const rows = codeRows(CODE, 'php')
</script>

<template>
  <HomeWindow class="pane" address="src/Payment/PaymentClient.php:64">
    <div class="in">
      <div class="row"><span class="tag err">Error</span><span class="tag">POST /api/checkout</span><span class="tag">checkout</span></div>
      <h4 class="error__type">App\Payment\PaymentTimeout</h4>
      <p class="error__message">No answer from payments after 5.00 s</p>
      <div class="cmd">
        <pre class="code" tabindex="0" aria-label="src/Payment/PaymentClient.php" :style="{ counterReset: `l ${FIRST_LINE - 1}` }"><CodeRows :rows="rows" :hit="THROWN - FIRST_LINE" /></pre>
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
