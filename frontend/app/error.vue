<script setup lang="ts">
import type { NuxtError } from '#app'
import NotFoundGames from '~/components/brand/NotFoundGames.vue'

// The site's error page: 404 says «Bug not found — but we will catch it» and
// has a choice of three games; any other error shows its code and its own words.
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
    <div class="b page">
      <NotFoundGames v-if="notFound">
        <h1>{{ title }}</h1>
        <p class="lead">{{ line }}</p>
        <div class="go">
          <a :href="localePath('/')" class="btn" @click.prevent="goHome">{{ t('notFound.home') }}</a>
          <a :href="`${localePath('/')}#features`" class="btn second">{{ t('notFound.features') }}</a>
          <a :href="docsUrl" target="_blank" rel="noopener" class="btn second">{{ t('notFound.docs') }}</a>
        </div>
      </NotFoundGames>
      <section v-else class="broken">
        <p class="broken__code">{{ error.statusCode || 500 }}</p>
        <h1>{{ title }}</h1>
        <p class="broken__line">{{ line }}</p>
        <div class="broken__actions">
          <button type="button" class="btn" @click="goHome">{{ t('notFound.home') }}</button>
          <a :href="docsUrl" target="_blank" rel="noopener" class="btn second">{{ t('notFound.docs') }}</a>
        </div>
      </section>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.broken {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 16px;
  min-height: min(100svh, 820px);
  padding: 124px 24px 90px;
  text-align: center;
}

.broken h1 {
  margin-top: 40px;
  font-size: 54px;
}

.broken__code {
  font-size: 200px;
  font-weight: 700;
  line-height: 0.8;
  letter-spacing: -0.05em;
}

.broken__line {
  margin-bottom: 14px;
  font-size: 20px;
  color: var(--text-2);
}

.broken__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
}

@media (max-width: 700px) {
  .broken h1 {
    margin-top: 24px;
    font-size: 38px;
  }

  .broken__code {
    font-size: 130px;
  }
}
</style>
