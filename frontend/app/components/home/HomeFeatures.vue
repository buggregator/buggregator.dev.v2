<script setup lang="ts">
import FeatureWindow from '~/components/home/FeatureWindow.vue'
import HomeHead from '~/components/home/HomeHead.vue'
import HomeQuestion from '~/components/home/HomeQuestion.vue'
import { HOME_FEATURE_COLUMNS, HOME_FEATURE_GROUPS } from '~/data/home-features'

// Every feature under six questions: three columns, on a smaller screen one
// list in the order of HOME_FEATURE_GROUPS.
const { t } = useI18n()
const about = ref<InstanceType<typeof FeatureWindow> | null>(null)
const count = HOME_FEATURE_GROUPS.reduce((sum, g) => sum + g.features.length, 0)
const orderOf = (id: string) => HOME_FEATURE_GROUPS.findIndex(g => g.id === id)
</script>

<template>
  <section id="features" class="sec soft" aria-labelledby="home-features-title">
    <HomeHead id="home-features-title" :title="t('home.features.title')" :lead="t('home.features.lead', { count })" drawing="found" />
    <div class="asks">
      <div v-for="(column, i) in HOME_FEATURE_COLUMNS" :key="i">
        <HomeQuestion v-for="g in column" :key="g.id" :group="g" :style="{ order: orderOf(g.id) }" @open="id => about?.open(id)" />
      </div>
    </div>
    <FeatureWindow ref="about" />
  </section>
</template>
