<script setup lang="ts">
import BrandBug from '~/components/brand/BrandBug.vue'

// «404» of the brand book: the zero is a pair of braces with the orange
// beetle. `isEmpty`: only the place of the zero, a script draws it (BugYard).
defineProps<{ isEmpty?: boolean }>()
const BRACE = 'M-111-200C-67-188-54-158-54-109V-68Q-54-6 0 0Q-54 6-54 68V109C-54 158-67 188-111 200'
</script>

<template>
  <p class="four" role="img" aria-label="404">
    <span aria-hidden="true">4</span>
    <span class="home-place" aria-hidden="true">
      <svg v-if="!isEmpty" viewBox="-155 -140 310 280">
        <g fill="none" stroke="var(--link)" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">
          <path v-for="side in [-1, 1]" :key="side" :transform="`scale(${side} 1) translate(128 0) scale(0.62)`" vector-effect="non-scaling-stroke" :d="BRACE" />
        </g>
        <BrandBug x="-69" y="-69" width="138" height="138" />
      </svg>
    </span>
    <span aria-hidden="true">4</span>
  </p>
</template>

<style scoped>
.home-place svg {
  width: 100%;
  height: 100%;
}
</style>
