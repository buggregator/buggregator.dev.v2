<script setup lang="ts">
import CodeSample from '~/components/features/page/CodeSample.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { BROADCAST_ICONS } from './broadcast-icons'

// The shop's own side: the code that ships, and what its database says.
defineEmits<{ ship: [] }>()

const SHIP_CODE = `$order->markShipped();

OrderStatusUpdated::
    dispatch($order);`
</script>

<template>
  <div class="backend">
    <h2>Your backend</h2>
    <p class="backend__text">The order leaves the workshop. The code saves it and tells the page.</p>
    <div class="backend__code"><CodeSample :code="SHIP_CODE" lang="php" is-wrapped /></div>
    <div class="backend__db">
      <h3>Your database</h3>
      <dl>
        <div><dt>order</dt><dd>20418</dd></div>
        <div><dt>status</dt><dd class="backend__shipped">shipped</dd></div>
      </dl>
    </div>
    <button type="button" class="backend__ship" @click="$emit('ship')"><FeatureIcon :svg="BROADCAST_ICONS.send" />Ship it again</button>
  </div>
</template>

<style scoped>
.backend__text {
  font-size: 14px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.backend__code {
  margin: 8px 0 14px;
  border: 1px solid theme('colors.code.border');
  border-radius: 12px;
  background: theme('colors.code.bg');
}

.backend__code :deep(pre) {
  padding: 12px 14px;
  font-size: 12px;
}

.backend__db {
  margin: 14px 0 0;
  border: 1px solid theme('colors.landing-border');
  border-radius: 10px;
  background: theme('colors.landing-base');
  font-size: 14px;
}

.backend__db dl {
  margin: 0;
}

.backend__db dl div {
  display: flex;
  justify-content: space-between;
  padding: 8px 14px;
}

.backend__db h3 {
  padding: 9px 14px;
  border-bottom: 1px solid theme('colors.landing-border');
  font-size: 13px;
  font-weight: 600;
}

.backend__db dt {
  color: theme('colors.on-dark.secondary');
}

.backend__db dd {
  margin: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
}

.backend__db .backend__shipped {
  color: theme('colors.ok.DEFAULT');
}

.backend__ship {
  --icon-size: 20px;

  display: inline-flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 44px;
  margin-top: auto;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  transition: background-color 150ms ease;
}

.backend__ship:hover {
  background: theme('colors.landing-elevated');
}

.backend__ship:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

@media (max-width: 1279px) {
  .backend {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 6px 18px;
  }

  .backend h2,
  .backend__ship {
    grid-column: 1 / -1;
  }

  .backend__text {
    display: none;
  }

  .backend__code,
  .backend__db {
    margin: 0;
  }

  .backend__ship {
    margin-top: 8px;
  }
}

@media (max-width: 767px) {
  .backend {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
