<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { ORDER_ANSWERS } from '~/data/home-hero'

// What the agent answers about the events in the window beside it.
const { t } = useI18n()
</script>

<template>
  <div class="agent-answer" data-theme="dark">
    <p class="agent-answer__ask"><FeatureIcon name="terminal" /><span>{{ t('hero.answer.question') }}</span></p>
    <ul class="bare">
      <li v-for="a in ORDER_ANSWERS" :key="a.id">
        <FeatureIcon :name="a.icon" />
        <span><b>{{ t(`hero.answer.${a.id}.name`) }}</b> {{ t(`hero.answer.${a.id}.text`) }} <code v-if="'code' in a">{{ a.code }}</code></span>
      </li>
    </ul>
  </div>
</template>
