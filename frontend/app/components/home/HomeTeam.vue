<script setup lang="ts">
import BrandPattern from '~/components/brand/BrandPattern.vue'
import CopyButton from '~/components/home/CopyButton.vue'
import HomeHead from '~/components/home/HomeHead.vue'
import HomeLink from '~/components/home/HomeLink.vue'
import CodeRows from '~/components/ui/CodeRows.vue'
import { FEATURE_PAGES } from '~/data/features'
import { HELM_COMMAND, TEAM_CONFIG, TEAM_NEEDS, type TeamNeed } from '~/data/home-config'
import { codeRows } from '~/shared/lib/code/code-pieces'

// What a team needs, and the lines of `buggregator.yaml` that give it. Wide:
// the whole file beside the list, the picked lines lit. On a phone only the
// picked lines, right under the pressed item.
const { t } = useI18n()
const need = ref<TeamNeed>('sso')
const rowsOf = (id: TeamNeed) => (id === 'k8s' ? codeRows(HELM_COMMAND, 'sh') : codeRows(TEAM_CONFIG.find(c => c.id === id)!.yaml, 'config'))
</script>

<template>
  <section id="team" class="sec soft" aria-labelledby="home-team-title">
    <BrandPattern name="home-team" is-alive is-wide-only />
    <HomeHead id="home-team-title" :title="t('home.team.title')" :lead="t('home.team.lead')" />
    <div class="choose broad">
      <ul class="picks" :aria-label="t('home.team.label')">
        <li v-for="id in TEAM_NEEDS" :key="id">
          <button type="button" class="hold" :aria-pressed="need === id" @click="need = id">
            <b>{{ t(`home.team.items.${id}.name`) }}</b><small>{{ t(`home.team.items.${id}.text`) }}</small>
          </button>
          <div v-if="need === id" class="cmd team__below">
            <pre class="rows" tabindex="0" :aria-label="t(`home.team.items.${id}.name`)"><CodeRows :rows="rowsOf(id)" /></pre>
          </div>
        </li>
      </ul>
      <div>
        <div v-if="need === 'k8s'" class="cmd team__file">
          <div class="bar"><span class="file">Helm</span><CopyButton :text="HELM_COMMAND" /></div>
          <pre class="rows" tabindex="0" aria-label="Helm"><CodeRows :rows="rowsOf('k8s')" /></pre>
        </div>
        <div v-else class="cmd team__file">
          <div class="bar"><span class="file">buggregator.yaml</span></div>
          <pre class="rows yaml" tabindex="0" aria-label="buggregator.yaml"><CodeRows v-for="c in TEAM_CONFIG" :key="c.id" :rows="rowsOf(c.id)" :class="{ lit: need === c.id }" /></pre>
        </div>
        <div class="links">
          <HomeLink :to="FEATURE_PAGES.teams.to">{{ t('home.team.page') }}</HomeLink>
          <HomeLink href="https://docs.buggregator.dev/">{{ t('home.team.all') }}</HomeLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.picks {
  grid-template-columns: minmax(0, 1fr);
  list-style: none;
}

.picks button {
  width: 100%;
}

.team__below {
  display: none;
  margin: 8px 0 12px;
}

@container (max-width: 760px) {
  .team__below {
    display: block;
  }

  .team__file {
    display: none;
  }
}
</style>
