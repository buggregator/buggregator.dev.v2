<script setup lang="ts">
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import HarnsyCard from '~/components/home/HarnsyCard.vue'
import SponsorCard from '~/components/sections/SponsorsSection/SponsorCard.vue'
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
]
const track = (text: string) => trackEvent('cta_click', { cta_location: 'community', cta_text: text })
</script>

<template>
  <FeatureSection id="community" tone="deep" :title="t('home.community.title')" :lead="t('home.community.lead')">
    <div class="home-community">
      <div>
        <a href="https://github.com/buggregator/server" target="_blank" rel="noopener" class="home-button" @click="track('star_github')">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" /></svg>
          {{ t('home.community.star') }}<em v-if="exact">{{ exact }}</em>
        </a>
        <p class="home-links">
          <a v-for="l in LINKS" :key="l.id" :href="l.href" target="_blank" rel="noopener" class="home-link" @click="track(l.event)">{{ t(`home.community.${l.id}`) }}</a>
        </p>
        <dl class="home-community__numbers">
          <div v-for="n in numbers" :key="n.id"><dt>{{ t(`home.community.${n.id}`) }}</dt><dd>{{ n.value }}</dd></div>
        </dl>
        <ul v-if="faces.length" class="home-community__faces" :aria-label="t('home.community.faces')">
          <li v-for="c in faces" :key="c.login">
            <a :href="c.html_url" target="_blank" rel="noopener" :title="c.login">
              <img :src="`${c.avatar_url}&s=72`" :alt="c.login" width="36" height="36" loading="lazy">
            </a>
          </li>
        </ul>
        <div class="home-community__sponsors">
          <span>{{ t('home.community.sponsors') }}</span>
          <SponsorCard v-for="s in sponsors" :key="s.id" :sponsor="s" :tier="s.tier" />
          <a :href="patreonUrl as string" target="_blank" rel="noopener" class="home-link" @click="track('patreon')">{{ t('home.community.patreon') }}</a>
          <NuxtLink :to="localePath('/sponsors')" class="home-link">{{ t('home.community.ways') }}</NuxtLink>
        </div>
      </div>
      <HarnsyCard />
    </div>
  </FeatureSection>
</template>

<style scoped>
.home-community {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 64px;
  align-items: start;
}

.home-community .home-button em {
  padding-left: 10px;
  border-left: 1px solid rgba(255, 255, 255, 0.3);
  font-family: var(--font-mono);
  font-size: 12px;
  font-style: normal;
  font-weight: 500;
}

.home-community__numbers {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 44px;
  margin: 24px 0 22px;
}

.home-community__numbers div {
  display: flex;
  flex-direction: column-reverse;
}

.home-community__numbers dd {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
}

.home-community__numbers dt {
  font-size: 14px;
  color: var(--text-on-dark-secondary);
}

.home-community__faces {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.home-community__faces a,
.home-community__faces img {
  display: block;
  border-radius: 50%;
}

.home-community__faces img {
  width: 36px;
  height: 36px;
  background: var(--bg-elevated);
}

.home-community__faces a:hover {
  outline: 2px solid var(--accent-blue);
}

.home-community__sponsors {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 14px;
  margin-top: 22px;
  font-size: 15px;
  color: var(--text-on-dark-secondary);
}

@media (max-width: 1199px) {
  .home-community {
    gap: 40px;
  }
}

@media (max-width: 767px) {
  .home-community {
    grid-template-columns: minmax(0, 1fr);
  }

  .home-community__numbers {
    gap: 16px 32px;
  }

  .home-community__faces a {
    padding: 4px;
  }

  .home-community__faces {
    gap: 0;
  }
}
</style>
