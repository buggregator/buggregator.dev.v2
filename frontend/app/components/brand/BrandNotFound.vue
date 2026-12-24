<script setup lang="ts">
import BrandBug from '~/components/brand/BrandBug.vue'

// «404» of the brand book: the zero is a pair of braces with the orange beetle.
const BRACE = 'M-111-200C-67-188-54-158-54-109V-68Q-54-6 0 0Q-54 6-54 68V109C-54 158-67 188-111 200'
</script>

<template>
  <div class="four" role="img" aria-label="404">
    <span aria-hidden="true">4</span>
    <svg viewBox="-215 -215 430 430" aria-hidden="true">
      <g fill="none" stroke="var(--action)" stroke-width="26" stroke-linecap="round" stroke-linejoin="round">
        <path transform="scale(-1 1) translate(196 0)" :d="BRACE" />
        <path transform="translate(196 0)" :d="BRACE" />
      </g>
      <BrandBug x="-114" y="-110" width="228" height="228" />
    </svg>
    <span aria-hidden="true">4</span>
  </div>
</template>

<style scoped>
.four {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 330px;
  font-weight: 700;
  line-height: 0.8;
  letter-spacing: -0.05em;
}

.four > svg {
  width: 360px;
}

@media (max-width: 900px) {
  .four {
    gap: 4px;
    font-size: 150px;
  }

  .four > svg {
    width: 158px;
  }
}

@media (max-width: 380px) {
  .four {
    font-size: 120px;
  }

  .four > svg {
    width: 126px;
  }
}
</style>
