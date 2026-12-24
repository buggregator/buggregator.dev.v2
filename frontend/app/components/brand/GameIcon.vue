<script setup lang="ts">
import type { GameId } from '~/shared/lib/brand/games/choice'

// The small picture of a game on its button. Decoration only: the name stands beside it.
defineProps<{ game: GameId }>()
</script>

<template>
  <svg viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <template v-if="game === 'plane'">
      <path d="M6 18c0-4 5-6 12-6h13l8-7h4l-2 12c-4 5-12 7-22 7-8 0-13-2-13-6Z" />
      <path d="M18 12c0-4 7-4 8 0M20 18h12M3 12v12" />
      <circle cx="11" cy="18" r="1.6" fill="var(--accent)" stroke="none" />
    </template>
    <template v-else-if="game === 'periscope'">
      <circle cx="24" cy="16" r="12" />
      <path d="M24 7v5M24 20v5M12.500 19c3 0 3-2 5.800-2s2.800 2 5.700 2 2.800-2 5.700-2 2.800 2 5.800 2" />
      <circle cx="24" cy="15" r="2.400" fill="var(--accent)" stroke="none" />
      <path d="M7 5C4 6 4 9 4 12s-1 4-3 4c2 0 3 1 3 4s0 6 3 7M41 5c3 1 3 4 3 7s1 4 3 4c-2 0-3 1-3 4s0 6-3 7" />
    </template>
    <template v-else>
      <rect x="1.500" y="3" width="45" height="26" rx="6.500" />
      <rect x="12" y="7.500" width="24" height="17" rx="2" />
      <path d="M14.500 10.500l6 1.600M33.500 13.500l-4.500 1.200" />
      <path d="M20.500 17c-1.200 0-1 1.100-1 2 0 .600-.300 1-.900 1 .600 0 .900.400.900 1 0 .900-.200 1.500 1 1.500M27.500 17c1.200 0 1 1.100 1 2 0 .600.300 1 .900 1-.600 0-.900.400-.900 1 0 .900.200 1.500-1 1.500" stroke-width="1.500" />
      <circle cx="24" cy="14" r="2.300" fill="var(--accent)" stroke="none" />
      <circle cx="6.700" cy="16" r="2" fill="currentColor" stroke="none" />
      <circle cx="41.300" cy="16" r="2" fill="currentColor" stroke="none" />
    </template>
  </svg>
</template>
