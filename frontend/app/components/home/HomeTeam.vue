<script setup lang="ts">
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import YamlText from '~/components/home/YamlText.vue'
import { FEATURE_PAGES } from '~/data/features'
import { HELM_COMMAND, TEAM_CONFIG, TEAM_NEEDS, type TeamNeed } from '~/data/home-config'

// What a team needs, and the lines of `buggregator.yaml` that give it. Wide:
// the whole file beside the list, the picked lines lit. On a phone only the
// picked lines, right under the pressed item.
const { t } = useI18n()
const need = ref<TeamNeed>('sso')
const linesOf = (id: TeamNeed) => TEAM_CONFIG.find(c => c.id === id)?.yaml
</script>

<template>
  <FeatureSection id="team" tone="deep" :title="t('home.team.title')" :lead="t('home.team.lead')">
    <div class="home-team">
      <ul :aria-label="t('home.team.label')">
        <li v-for="id in TEAM_NEEDS" :key="id">
          <button type="button" :aria-pressed="need === id" @click="need = id">
            <b>{{ t(`home.team.items.${id}.name`) }}</b>{{ t(`home.team.items.${id}.text`) }}
          </button>
          <div v-if="need === id" class="home-code home-team__below">
            <pre class="home-pre" tabindex="0" :aria-label="t(`home.team.items.${id}.name`)"><YamlText v-if="linesOf(id)" :yaml="linesOf(id)!" /><template v-else>{{ HELM_COMMAND }}</template></pre>
          </div>
        </li>
      </ul>
      <div class="home-code home-team__file">
        <div class="home-code__bar">{{ need === 'k8s' ? '$' : 'buggregator.yaml' }}</div>
        <pre v-if="need === 'k8s'" class="home-pre" tabindex="0" aria-label="Helm">{{ HELM_COMMAND }}</pre>
        <pre v-else class="home-pre home-team__lines" tabindex="0" aria-label="buggregator.yaml"><span v-for="c in TEAM_CONFIG" :key="c.id" :class="{ 'is-lit': need === c.id }"><YamlText :yaml="c.yaml" /></span></pre>
      </div>
    </div>
    <p class="home-links"><NuxtLink :to="FEATURE_PAGES.teams.to" class="home-link">{{ t('home.team.page') }}</NuxtLink><a href="https://docs.buggregator.dev/" target="_blank" rel="noopener" class="home-link">{{ t('home.team.all') }}</a></p>
  </FeatureSection>
</template>

<style scoped>
.home-team {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
  gap: 40px;
}

.home-team ul {
  display: grid;
  gap: 4px;
  align-content: start;
  min-width: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.home-team li {
  min-width: 0;
}

.home-team li button {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid transparent;
  border-radius: 10px;
  font-size: 15px;
  line-height: 1.45;
  text-align: left;
  color: var(--text-on-dark-secondary);
}

.home-team li button b {
  display: block;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
}

.home-team li button:hover {
  background: var(--bg-surface);
}

.home-team li button[aria-pressed="true"] {
  border-color: var(--accent-blue);
  color: var(--home-text);
  background: var(--accent-blue-subtle);
}

.home-team__below {
  display: none;
  margin: 8px 0 10px;
}

.home-team__file {
  position: sticky;
  top: 92px;
  align-self: start;
}

.home-team__lines {
  padding: 14px 0;
  line-height: 1.62;
}

.home-team__lines > span {
  display: block;
  width: max-content;
  min-width: 100%;
  padding: 7px 18px;
  opacity: 0.82;
  transition: opacity 0.2s, background-color 0.2s;
}

.home-team__lines > .is-lit {
  background: rgba(96, 165, 250, 0.14);
  opacity: 1;
}

@media (max-width: 767px) {
  .home-team {
    grid-template-columns: minmax(0, 1fr);
  }

  .home-team__file {
    display: none;
  }

  .home-team__below {
    display: block;
  }
}
</style>
