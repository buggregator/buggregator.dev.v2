<script setup lang="ts">
import HomeHead from '~/components/home/HomeHead.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { homeFeature, nextOpenTab, REPLACED_TOOLS } from '~/data/home-features'

// «Nine things you can stop running»: a browser full of tools. Closing a tab
// strikes its tool out; the focus goes to the next tab, after the last to the button.
const { t } = useI18n()
const ids = REPLACED_TOOLS.map(r => r.id)
const tools = REPLACED_TOOLS.map(r => ({ ...r, page: homeFeature(r.feature) }))

const closed = ref<ReadonlySet<string>>(new Set())
const isAllClosed = computed(() => closed.value.size === ids.length)
const toggleAll = () => { closed.value = new Set(isAllClosed.value ? [] : ids) }

const strip = ref<HTMLElement | null>(null)
const allButton = ref<HTMLButtonElement | null>(null)

async function close(id: string) {
  closed.value = new Set([...closed.value, id])
  const next = nextOpenTab(ids, closed.value, id)
  await nextTick()
  const tab = next && strip.value?.querySelector<HTMLElement>(`[data-tool="${next}"]`)
  ;(tab || allButton.value)?.focus()
}
</script>

<template>
  <section id="replaces" class="sec" aria-labelledby="home-replaces-title">
    <HomeHead id="home-replaces-title" :title="t('home.replaces.title')" :lead="t('home.replaces.lead')" />
    <div class="frame">
      <div ref="strip" class="strip">
        <span class="ours"><FeatureIcon name="sentry" class="ico" />Buggregator</span>
        <template v-for="r in tools" :key="r.id">
          <button v-if="!closed.has(r.id)" type="button" :data-tool="r.id" :aria-label="t('home.replaces.close', { name: r.tab })" @click="close(r.id)">
            <span>{{ r.tab }}</span><FeatureIcon name="times" class="ui" />
          </button>
        </template>
      </div>
      <ul class="nine">
        <li v-for="r in tools" :key="r.id" :class="{ 'is-shut': closed.has(r.id) }">
          <span class="was">{{ t(`home.replaces.before.${r.id}`) }}</span>
          <NuxtLink :to="r.page.to">
            <span class="shell"><FeatureIcon :name="r.page.icon" class="ico" /></span>
            <b>{{ r.name ?? r.page.label }}</b>
            <span>{{ t(`home.replaces.now.${r.id}`) }}</span>
          </NuxtLink>
        </li>
      </ul>
      <div class="nine-end">
        <button ref="allButton" type="button" class="btn second" @click="toggleAll">{{ isAllClosed ? t('home.replaces.reopen') : t('home.replaces.closeAll') }}</button>
        <p>{{ t('home.replaces.done') }} {{ t('home.replaces.next') }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The window cuts what stands out of it, so the ring of a tab goes inside. */
.strip button:focus-visible {
  outline-offset: -3px;
}
</style>
