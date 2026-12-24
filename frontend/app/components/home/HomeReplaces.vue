<script setup lang="ts">
import FeatureSection from '~/components/features/page/FeatureSection.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { homeFeature, nextOpenTab, REPLACED_TOOLS } from '~/data/home-features'

// «Nine things you can stop running»: a browser full of tools. Closing a tab
// strikes its row; the focus goes to the next tab, after the last to the button.
const { t } = useI18n()
const ids = REPLACED_TOOLS.map(r => r.id)
const rows = REPLACED_TOOLS.map(r => ({ ...r, page: homeFeature(r.feature) }))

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
  <FeatureSection id="replaces" tone="mid" :title="t('home.replaces.title')" :lead="t('home.replaces.lead')">
    <div class="home-replaces">
      <div ref="strip" class="home-replaces__strip">
        <span class="home-replaces__tab is-ours"><FeatureIcon name="bug" />Buggregator</span>
        <template v-for="r in rows" :key="r.id">
          <button
            v-if="!closed.has(r.id)"
            type="button"
            class="home-replaces__tab"
            :data-tool="r.id"
            :aria-label="t('home.replaces.close', { name: r.tab })"
            @click="close(r.id)"
          >
            <span>{{ r.tab }}</span><FeatureIcon name="times" />
          </button>
        </template>
      </div>
      <ul>
        <li v-for="r in rows" :key="r.id" :class="{ 'is-closed': closed.has(r.id) }">
          <span class="home-replaces__before">{{ t(`home.replaces.before.${r.id}`) }}</span>
          <NuxtLink :to="r.page.to">
            <FeatureIcon :name="r.page.icon" /><b>{{ r.name ?? r.page.label }}</b><span>{{ t(`home.replaces.now.${r.id}`) }}</span>
          </NuxtLink>
        </li>
      </ul>
      <div class="home-replaces__end">
        <button ref="allButton" type="button" class="site-button site-button--second" @click="toggleAll">
          {{ isAllClosed ? t('home.replaces.reopen') : t('home.replaces.closeAll') }}
        </button>
        <p>{{ t('home.replaces.done') }} {{ t('home.replaces.next') }}</p>
      </div>
    </div>
  </FeatureSection>
</template>

<style scoped>
.home-replaces {
  overflow: hidden;
  border: 1px solid var(--border-default);
  border-radius: 14px;
  background: var(--bg-surface);
}

.home-replaces__strip {
  display: flex;
  gap: 4px;
  min-height: 53px;
  padding: 10px 10px 0;
  overflow-x: auto;
  border-bottom: 1px solid var(--border-default);
  background: var(--bg-deepest);
  scrollbar-width: none;
}

.home-replaces__tab {
  --icon-size: 13px;

  display: inline-flex;
  flex: 0 1 auto;
  align-items: center;
  gap: 7px;
  min-width: 0;
  min-height: 42px;
  padding: 0 10px 0 12px;
  border-radius: 9px 9px 0 0;
  font-size: 13px;
  white-space: nowrap;
  color: var(--home-text);
  background: var(--bg-surface);
}

.home-replaces__tab > span:first-child:not(.feature-icon) {
  overflow: hidden;
  text-overflow: ellipsis;
}

.home-replaces__tab .feature-icon {
  color: var(--text-on-dark-secondary);
}

.home-replaces__tab:not(.is-ours):hover {
  color: #fff;
  background: var(--bg-elevated);
}

.home-replaces__tab:not(.is-ours):hover .feature-icon {
  color: var(--err);
}

.home-replaces__tab:focus-visible {
  outline-offset: -3px;
}

.home-replaces__tab.is-ours {
  --icon-size: 16px;

  flex: none;
  padding-right: 16px;
  font-weight: 600;
  color: #fff;
  background: var(--bg-elevated);
}

.home-replaces__tab.is-ours .feature-icon {
  color: var(--accent-blue);
}

.home-replaces ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.home-replaces li {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 8fr);
  gap: 24px;
  align-items: center;
  min-height: 52px;
  padding: 0 20px;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 15px;
  transition: background-color 0.2s;
}

.home-replaces__before {
  justify-self: start;
  color: var(--home-text);
}

.home-replaces li a {
  --icon-size: 18px;

  display: grid;
  grid-template-columns: 20px 118px minmax(0, 1fr);
  gap: 10px;
  align-items: center;
  min-height: 44px;
  line-height: 1.4;
  color: var(--text-on-dark-secondary);
  text-decoration: none;
}

.home-replaces li a b {
  font-weight: 600;
  color: #fff;
}

.home-replaces li a:hover b {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.home-replaces .is-closed {
  background: rgba(96, 165, 250, 0.07);
}

.is-closed .home-replaces__before {
  color: var(--text-on-dark-secondary);
  text-decoration: line-through;
}

.is-closed .feature-icon {
  color: var(--accent-blue);
}

.home-replaces__end {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 16px 20px;
  font-size: 15px;
  color: var(--home-text);
}

@media (max-width: 1199px) {
  .home-replaces__tab {
    flex: none;
  }
}

@media (max-width: 767px) {
  .home-replaces__tab {
    min-height: 44px;
  }

  .home-replaces li {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
    padding: 12px 16px;
  }

  .home-replaces__before {
    font-size: 14px;
  }

  .home-replaces li a {
    grid-template-columns: 20px minmax(0, 1fr);
    gap: 2px 9px;
    padding-top: 4px;
  }

  .home-replaces li a > span:last-child {
    grid-column: 2;
  }

  .home-replaces__end {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
