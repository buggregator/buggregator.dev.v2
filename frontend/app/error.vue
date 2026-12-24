<script setup lang="ts">
import type { NuxtError } from '#app'
import BrandNotFound from '~/components/brand/BrandNotFound.vue'

// The site's error page: 404 says «Bug not found — but we will catch it» under
// the 404 of the brand book; any other error shows its code and its own words.
const props = defineProps<{ error: NuxtError }>()

const { t } = useI18n()
const localePath = useLocalePath()
const docsUrl = 'https://docs.buggregator.dev'

const notFound = computed(() => props.error.statusCode === 404)
const title = computed(() => (notFound.value ? t('notFound.title') : t('notFound.errorTitle')))
const line = computed(() => (notFound.value ? t('notFound.line') : t('notFound.errorLine')))

useHead({ title, meta: [{ name: 'robots', content: 'noindex' }] })

const goHome = () => clearError({ redirect: localePath('/') })
</script>

<template>
  <NuxtLayout name="landing">
    <section class="b nf">
      <BrandNotFound v-if="notFound" />
      <p v-else class="nf__code">{{ error.statusCode || 500 }}</p>
      <h1>{{ title }}</h1>
      <p class="nf__line">{{ line }}</p>
      <div class="nf__actions">
        <button type="button" class="btn" @click="goHome">{{ t('notFound.home') }}</button>
        <a :href="docsUrl" target="_blank" rel="noopener" class="btn second">{{ t('notFound.docs') }}</a>
      </div>
    </section>
  </NuxtLayout>
</template>

<style scoped>
.nf {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 16px;
  min-height: min(100svh, 820px);
  padding: 124px 24px 90px;
  text-align: center;
}

.nf h1 {
  margin-top: 40px;
  font-size: 54px;
}

.nf__code {
  font-size: 200px;
  font-weight: 700;
  line-height: 0.8;
  letter-spacing: -0.05em;
}

.nf__line {
  margin-bottom: 14px;
  font-size: 20px;
  color: var(--text-2);
}

.nf__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
}

@media (max-width: 700px) {
  .nf h1 {
    margin-top: 24px;
    font-size: 38px;
  }

  .nf__code {
    font-size: 130px;
  }
}
</style>
