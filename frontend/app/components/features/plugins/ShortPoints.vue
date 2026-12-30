<script setup lang="ts">
// Three short facts in a row: a name and a line about it.
defineProps<{ points: { title: string, text: string }[] }>()
</script>

<template>
  <dl class="points">
    <div v-for="point in points" :key="point.title"><dt>{{ point.title }}</dt><dd>{{ point.text }}</dd></div>
  </dl>
</template>

<style scoped>
.points {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15em), 1fr));
  gap: 24px 40px;
  margin: 0;
}

.points dt {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.points dd {
  margin: 6px 0 0;
  font-size: 16px;
  line-height: 1.55;
  text-wrap: pretty;
  color: var(--text-2);
}
</style>
