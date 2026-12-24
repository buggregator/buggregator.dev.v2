<script setup lang="ts">
// Code that may be wider than its box: then the box takes the focus, so the
// arrow keys scroll it.
defineProps<{ label: string, role?: 'region' | 'group' }>()

const box = ref<HTMLElement | null>(null)
const { canScrollLeft, canScrollRight } = useScrollEdges(box)
const isScrollable = computed(() => canScrollLeft.value || canScrollRight.value)
</script>

<template>
  <div ref="box" class="scroll-box" :role="role ?? 'region'" :aria-label="label" :tabindex="isScrollable ? 0 : undefined">
    <slot />
  </div>
</template>

<style scoped>
.scroll-box {
  overflow: auto;
}

.scroll-box:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: -2px;
}
</style>
