<script setup lang="ts">
import HomeHead from '~/components/home/HomeHead.vue'
import CodeWords from '~/components/ui/CodeWords.vue'
import SiteLink from '~/components/ui/SiteLink.vue'
import { ONE_BINARY_ROWS, ONE_BINARY_SOURCE_URL } from '~/data/one-binary'

// What one binary takes on a computer, next to a tool that starts with npx (#15074).
const { t } = useI18n()
const rows = ONE_BINARY_ROWS.map(r => ({ id: r.id, isKey: 'isKey' in r, isWide: 'isWide' in r }))
</script>

<template>
  <section id="one-binary" class="sec one-binary" aria-labelledby="home-binary-title">
    <HomeHead id="home-binary-title" :title="t('home.binary.title')" />
    <p class="one-binary__text"><CodeWords :text="t('home.binary.text')" /></p>
    <div class="frame">
      <table>
        <thead>
          <tr>
            <td />
            <th scope="col">Buggregator</th>
            <th scope="col">{{ t('home.binary.them') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="r.id" :class="{ 'is-key': r.isKey, 'is-wide': r.isWide }">
            <th scope="row">{{ t(`home.binary.rows.${r.id}.name`) }}</th>
            <td>{{ t(`home.binary.rows.${r.id}.us`) }}</td>
            <td>{{ t(`home.binary.rows.${r.id}.them`) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="small-note one-binary__source">{{ t('home.binary.source') }}</p>
    <div class="links"><SiteLink :href="ONE_BINARY_SOURCE_URL">{{ t('home.binary.how') }}</SiteLink></div>
  </section>
</template>

<style scoped>
.one-binary__text {
  max-width: 44em;
  margin: -20px 0 36px;
  font-size: 20px;
  line-height: 1.5;
  color: var(--text-2);
  text-wrap: pretty;
}

table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 18px;
  line-height: 1.4;
}

:is(th, td) {
  padding: 16px 28px;
  text-align: left;
  vertical-align: baseline;
  font-weight: 400;
  color: var(--text-2);
}

tr + tr :is(th, td),
tbody :is(th, td) {
  border-top: 1px solid var(--line);
}

thead th {
  padding-block: 20px;
  font-weight: 600;
  color: var(--text);
}

/* Our column stands on a ground of its own. */
tr > :nth-child(2) {
  background: var(--info-bg);
  color: var(--text);
}

.is-key th {
  font-weight: 600;
  color: var(--text);
}

.is-key td {
  font-size: 34px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -.03em;
}

.one-binary__source {
  margin-top: 18px;
}

@container (max-width: 760px) {
  .one-binary__text {
    margin: -8px 0 28px;
    font-size: 18px;
  }

  .is-wide {
    display: none;
  }

  table {
    font-size: 15px;
  }

  :is(th, td) {
    padding: 14px 10px;
    overflow-wrap: break-word;
  }

  .is-key td {
    font-size: 24px;
  }
}
</style>
