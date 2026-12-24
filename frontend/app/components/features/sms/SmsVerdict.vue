<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { Tone } from '~/shared/lib/sms/sms-words'

// «The code is cut off»: the colour always comes with an icon and words.
defineProps<{ tone: Tone }>()
</script>

<template>
  <b class="verdict" :class="`verdict--${tone}`"><FeatureIcon :name="tone === 'ok' ? 'check' : 'cut'" /><slot /></b>
</template>

<style scoped>
.verdict {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
}

.verdict--ok { color: #4ade80; }
.verdict--warn { color: #fbbf24; }
</style>
