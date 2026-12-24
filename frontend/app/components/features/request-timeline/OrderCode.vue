<script setup lang="ts">
import type { OrderCodeLine } from './orders-page'

// The lines of OrderController.php that make the queries.
defineProps<{ lines: OrderCodeLine[] }>()

// Lines wider than the box scroll with the keyboard too.
const box = ref<HTMLElement | null>(null)
const { canScrollLeft, canScrollRight } = useScrollEdges(box)
const isScrollable = computed(() => canScrollLeft.value || canScrollRight.value)
</script>

<template>
  <div class="order-code">
    <h3>OrderController.php</h3>
    <div ref="box" class="order-code__box" role="region" aria-label="OrderController.php" :tabindex="isScrollable ? 0 : undefined">
      <div class="order-code__sheet">
        <div v-for="line in lines" :key="line.text" class="order-code__line" :class="line.tone && `order-code__line--${line.tone}`"><span>{{ line.no }}</span>{{ line.text }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.order-code {
  border-bottom: 1px solid #374151;
}

.order-code h3 {
  padding: 14px 20px 0;
}

.order-code__box {
  padding: 8px 0 12px;
  overflow-x: auto;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-variant-ligatures: none;
  line-height: 22px;
  color: #d1d5db;
}

.order-code__box:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}

.order-code__sheet {
  width: max-content;
  min-width: 100%;
}

.order-code__line {
  min-height: 22px;
  padding: 0 16px 0 20px;
  white-space: pre;
}

.order-code__line span {
  display: inline-block;
  width: 24px;
  color: #8f99a9;
  user-select: none;
}

.order-code__line--repeat { background: #4a3a0c; color: #fff; }
.order-code__line--fixed { background: #12351f; color: #fff; }
.order-code__line--repeat span,
.order-code__line--fixed span { color: #e5e7eb; }

@media (max-width: 639px) {
  .order-code h3,
  .order-code__line {
    padding-right: 14px;
    padding-left: 14px;
  }
}
</style>
