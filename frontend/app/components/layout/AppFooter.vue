<script setup lang="ts">
import FooterBrand from '~/components/layout/AppFooter/FooterBrand.vue'
import FooterGroup from '~/components/layout/AppFooter/FooterGroup.vue'
import FooterLink from '~/components/layout/AppFooter/FooterLink.vue'
import FooterBottom from '~/components/layout/AppFooter/FooterBottom.vue'
import { FEATURE_MENU_COLUMNS, FEATURE_PAGES } from '~/data/features'
import { FOOTER_RESOURCES, footerCommunity } from '~/data/footer'
import type { FooterLink as FooterLinkData } from '~/data/footer'

// Site footer (#6758, design #6756 A): brand with install and stars, the
// feature groups of the «Features» menu in three columns (an accordion on
// phones), Resources and Community, then the bottom row.
const { t } = useI18n()
const localePath = useLocalePath()
const { discordUrl } = useRuntimeConfig().public

const side = computed(() => [
  { id: 'resources', title: t('footer.resources'), links: FOOTER_RESOURCES },
  { id: 'community', title: t('footer.community'), links: footerCommunity(discordUrl as string) },
])

function linkProps(link: FooterLinkData) {
  if ('href' in link) return { label: t(link.label), href: link.href }
  return link.localized
    ? { label: t(link.label), to: localePath(link.to) }
    : { label: t(link.label), to: link.to, enOnly: true }
}
</script>

<template>
  <footer class="ft">
    <img src="/brand/footer-pattern.svg" alt="" width="1000" height="720" loading="lazy" decoding="async" class="ft__pattern">
    <div class="ft__inner">
      <div class="ft__grid">
        <FooterBrand />

        <nav class="ft__features" :aria-label="t('nav.features')">
          <div v-for="(column, i) in FEATURE_MENU_COLUMNS" :key="i" class="ft__column">
            <FooterGroup
              v-for="group in column"
              :id="`features-${group.id}`"
              :key="group.id"
              :title="t(`featureMenu.groups.${group.id}`)"
              :count="group.features.length"
              collapsible
            >
              <FooterLink
                v-for="id in group.features"
                :key="id"
                :label="FEATURE_PAGES[id].label"
                :to="FEATURE_PAGES[id].to"
                :is-new="FEATURE_PAGES[id].isNew"
                en-only
              />
            </FooterGroup>
          </div>
        </nav>

        <div class="ft__side">
          <FooterGroup v-for="list in side" :id="list.id" :key="list.id" :title="list.title">
            <FooterLink v-for="link in list.links" :key="link.label" v-bind="linkProps(link)" />
          </FooterGroup>
        </div>
      </div>

      <FooterBottom />
    </div>
  </footer>
</template>

<style scoped>
.ft {
  position: relative;
  overflow: hidden;
  padding: 64px 0 0;
  border-top: 1px solid theme('colors.landing-border-subtle');
  background: theme('colors.section-mid');
}

/* The quiet pattern of the brand book: no orange, it fades where the links are. */
.ft__pattern {
  position: absolute;
  top: 0;
  right: 0;
  width: auto;
  max-width: none;
  height: 100%;
  opacity: 0.5;
  pointer-events: none;
  mask-image: linear-gradient(90deg, transparent 40%, #000);
}

.ft__inner {
  position: relative;
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 32px;
}

.ft__grid {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr) 150px;
  gap: 40px;
}

.ft__features {
  display: grid;
  grid-template-columns: repeat(3, auto);
  gap: 28px;
}

.ft__column > * + * {
  margin-top: 24px;
}

.ft__side > * + * {
  margin-top: 28px;
}

@media (max-width: 1023px) {
  .ft__grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .ft__pattern {
    top: auto;
    bottom: 0;
    height: 420px;
    opacity: 0.35;
  }

  .ft__side {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 40px;
  }

  .ft__side > * + * {
    margin-top: 0;
  }
}

@media (max-width: 639px) {
  .ft {
    padding-top: 40px;
  }

  /* The quiet pattern of the brand book: no orange, it fades where the links are. */
.ft__pattern {
  position: absolute;
  top: 0;
  right: 0;
  width: auto;
  max-width: none;
  height: 100%;
  opacity: 0.5;
  pointer-events: none;
  mask-image: linear-gradient(90deg, transparent 40%, #000);
}

.ft__inner {
  position: relative;
    padding: 0 16px;
  }

  .ft__grid {
    gap: 32px;
  }

  .ft__features {
    display: block;
    border-bottom: 1px solid theme('colors.landing-border-subtle');
  }

  .ft__column > * + * {
    margin-top: 0;
  }

  .ft__side {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
  }
}
</style>
