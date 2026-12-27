<script setup lang="ts">
import HomeHead from '~/components/home/HomeHead.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import SponsorCard from '~/components/sections/SponsorsSection/SponsorCard.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { YOUTUBE_CHANNEL } from '~/data/feature-videos'
import { sponsors } from '~/data/sponsors'
import { useGitHubStore } from '~/stores/github'

// Open source: the star, live numbers from GitHub (useGitHubStore, loaded by
// the layout; a number that did not load is left out), the people, sponsors.
const { t } = useI18n()
const { trackEvent } = useGtag()
const { discordUrl, patreonUrl } = useRuntimeConfig().public
const localePath = useLocalePath()
const github = useGitHubStore()
const { exact } = useServerStars()

const FACES = 18
const faces = computed(() => github.contributors.slice(0, FACES))
const short = (n: number) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n)
const numbers = computed(() => [
  { id: 'stars', value: github.totalStars && short(github.totalStars) },
  { id: 'downloads', value: github.totalDownloads && short(github.totalDownloads) },
  { id: 'people', value: github.contributors.length && `${github.contributors.length}+` },
  { id: 'license', value: 'MIT' },
].filter(n => n.value))

const LINKS = [
  { id: 'issues', event: 'browse_issues', href: 'https://github.com/buggregator/server/issues' },
  { id: 'contribute', event: 'contribute', href: 'https://docs.buggregator.dev/contributing.html' },
  { id: 'discord', event: 'discord', href: discordUrl as string },
  { id: 'youtube', event: 'youtube', href: YOUTUBE_CHANNEL },
]
const track = (text: string) => trackEvent('cta_click', { cta_location: 'community', cta_text: text })
</script>

<template>
  <section id="community" class="sec soft" aria-labelledby="home-community-title">
    <HomeHead id="home-community-title" :title="t('home.community.title')" :lead="t('home.community.lead')" />
    <div class="open">
      <div>
        <a href="https://github.com/buggregator/server" target="_blank" rel="noopener" class="btn large" @click="track('star_github')">
          <FeatureIcon name="star" class="ui" />{{ t('home.community.star') }}<span v-if="exact" class="cnt">{{ exact }}</span>
        </a>
        <div class="links"><SiteLink v-for="l in LINKS" :key="l.id" :href="l.href" @click="track(l.event)">{{ t(`home.community.${l.id}`) }}</SiteLink></div>
        <dl class="facts">
          <div v-for="n in numbers" :key="n.id"><dt>{{ t(`home.community.${n.id}`) }}</dt><dd>{{ n.value }}</dd></div>
        </dl>
        <ul v-if="faces.length" class="faces" :aria-label="t('home.community.faces')">
          <li v-for="c in faces" :key="c.login">
            <a :href="c.html_url" target="_blank" rel="noopener" :title="c.login"><img :src="`${c.avatar_url}&s=96`" :alt="c.login" width="48" height="50" loading="lazy"></a>
          </li>
        </ul>
        <div class="links community__sponsors">
          <span>{{ t('home.community.sponsors') }}</span>
          <SponsorCard v-for="s in sponsors" :key="s.id" :sponsor="s" :tier="s.tier" />
          <SiteLink :href="patreonUrl as string" @click="track('patreon')">{{ t('home.community.patreon') }}</SiteLink>
          <SiteLink :to="localePath('/sponsors')">{{ t('home.community.ways') }}</SiteLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.community__sponsors {
  align-items: baseline;
  color: var(--text-2);
}
</style>
