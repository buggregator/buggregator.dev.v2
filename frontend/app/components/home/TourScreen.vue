<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// A whole window of the app with a play button over it: starts the tour video.
// On a phone it is the same wide window, so the name of the button stays near.
withDefaults(defineProps<{ title: string, length: string, src?: string, alt?: string, isEager?: boolean }>(), { src: '/features/home/request.webp' })
defineEmits<{ play: [] }>()
</script>

<template>
  <div class="screen">
    <img :src="src" width="1600" height="1000" :alt="alt ?? ''" :loading="isEager ? 'eager' : 'lazy'" decoding="async">
    <button type="button" class="play" @click="$emit('play')">
      <span class="shell"><FeatureIcon name="play" class="play__icon" /></span>
      <span class="name">{{ title }}<i>{{ length }}</i></span>
    </button>
  </div>
</template>

<style scoped>
.screen img {
  width: 100%;
  height: auto;
  min-height: 220px;
  object-fit: cover;
}

.play__icon {
  --icon-size: 46px;
}

@container (max-width: 760px) {
  .play__icon {
    --icon-size: 34px;
  }
}
</style>
