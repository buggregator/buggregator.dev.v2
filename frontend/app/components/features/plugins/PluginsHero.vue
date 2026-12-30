<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import PluginRunDemo from '~/components/features/plugins/PluginRunDemo.vue'
</script>

<template>
  <section class="plugins-hero">
    <div class="plugins-hero__wrap">
      <FeatureIntro
        feature="plugins"
        layout="row"
        title="The tests failed. One card says which ones, and why"
        text="Turn on a ready plugin, and each run of your tests or linter stands next to your errors and logs. For your own JSON, write a short one, or ask your AI agent to."
      />
      <PluginRunDemo class="plugins-hero__demo" />
    </div>
  </section>
</template>

<style scoped>
.plugins-hero {
  padding: var(--feature-hero-top) 0 72px;
  font-family: var(--font-ui);
  color: var(--text);
}

.plugins-hero__wrap {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 32px;
}

.plugins-hero__demo {
  margin-top: 28px;
}

@media (max-width: 767px) {
  .plugins-hero__wrap {
    padding: 0 16px;
  }
}
</style>
