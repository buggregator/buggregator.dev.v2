<script setup lang="ts">
import HomeWindow from '~/components/home/HomeWindow.vue'
</script>

<template>
  <!-- Step 5: the caught mail. The button in it is the danger, so it has the orange ring. -->
  <HomeWindow class="pane" address="orders@northwind.example → anna@example.com">
    <template #name>HTML</template>
    <div class="in">
      <h4>Your payment did not go through</h4>
      <div class="paper">
        <strong>Northwind</strong>
        <h4>Your payment did not go through</h4>
        <p>Hi Anna, your payment of <b>84.50 EUR</b> for order NW-20418 did not go through. You have not been charged.</p>
        <span class="buy">Pay again</span>
      </div>
    </div>
  </HomeWindow>
</template>
