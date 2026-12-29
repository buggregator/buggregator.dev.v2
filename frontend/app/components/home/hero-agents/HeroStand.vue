<script setup lang="ts">
import HeroSection from '~/components/sections/HeroSection.vue'
import HeroA from '~/components/home/hero-agents/HeroA.vue'
import HeroB from '~/components/home/hero-agents/HeroB.vue'
import HeroC from '~/components/home/hero-agents/HeroC.vue'

// Only for the stand of #14244, never for the site: a switch between today's
// first screen and the three new ones, /?hero=a&theme=light.
const route = useRoute()
const VARIANTS = [{ id: 'now', label: 'Сейчас' }, { id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }] as const
const hero = computed(() => VARIANTS.find(v => v.id === route.query.hero)?.id ?? 'a')
const theme = computed(() => (route.query.theme === 'light' ? 'light' : 'dark'))
const to = (query: Record<string, string>) => ({ path: route.path, query: { hero: hero.value, theme: theme.value, ...query } })
</script>

<template>
  <HeroSection v-if="hero === 'now'" />
  <HeroA v-else-if="hero === 'a'" :key="theme" :theme="theme" />
  <HeroB v-else-if="hero === 'b'" :key="theme" :theme="theme" />
  <HeroC v-else />
  <Teleport to="body">
    <nav v-if="route.query.bar !== '0'" class="stand-bar" aria-label="Варианты">
      <NuxtLink v-for="v in VARIANTS" :key="v.id" :to="to({ hero: v.id })" :aria-current="hero === v.id">{{ v.label }}</NuxtLink>
      <NuxtLink v-if="hero === 'a' || hero === 'b'" :to="to({ theme: theme === 'dark' ? 'light' : 'dark' })">{{ theme === 'dark' ? 'Светлый фон' : 'Тёмный фон' }}</NuxtLink>
    </nav>
  </Teleport>
</template>

<style>
.stand-bar { position: fixed; z-index: 90; left: 50%; bottom: 14px; translate: -50%; display: flex; gap: 4px; padding: 5px; border-radius: 12px; background: #fff; box-shadow: 0 6px 24px rgb(0 0 0 / .4); font: 600 14px/1 "DM Sans", sans-serif; white-space: nowrap }
.stand-bar a { padding: 11px 13px; border-radius: 8px; color: #111827; text-decoration: none }
.stand-bar a:hover { background: #E6ECF8 }
.stand-bar a[aria-current="true"] { background: #2563EB; color: #fff }
</style>
