<script setup lang="ts">
// The head of a block of the home page: the title, one line under it and, on
// a wide screen, a drawing of the brand book (public/brand/<drawing>-dark.svg).
defineProps<{ id: string, title: string, lead?: string, tag?: string, drawing?: 'found' | 'connect' }>()
</script>

<template>
  <div class="head">
    <div>
      <span v-if="tag" class="tag ver">{{ tag }}</span>
      <h2 :id="id">{{ title }}</h2>
      <p v-if="lead">{{ lead }}</p>
    </div>
    <img v-if="drawing" :src="`/brand/${drawing}-dark.svg`" alt="" width="320" height="220" loading="lazy" class="pic">
  </div>
</template>
