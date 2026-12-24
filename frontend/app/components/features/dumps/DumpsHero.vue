<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import HeroCode from './HeroCode.vue'
import HeroFeed from './HeroFeed.vue'
import RichText from './RichText.vue'
import ShopPhone from './ShopPhone.vue'
import { useDumpHero } from './useDumpHero'
import { DESTINATIONS, PAUSE_STORIES, STORIES, STORY_ANSWER } from '~/data/dumps-demo'
import type { Lock } from '~/shared/lib/dumps/hero'

// The hero of /features/dumps: a dump() that breaks the answer of the shop,
// the switch that repairs it, and three more calls for the same line.
const { state, screen, destination, pickCall, release } = useDumpHero()

const story = computed(() => {
  const { call, lock } = state.value
  if (destination.value === 'answer') return STORY_ANSWER
  return call === 'pause' ? PAUSE_STORIES[lock] : STORIES[call]
})

// Continue and Stop work once and are off after that: the focus goes to the
// call that made them, which starts the pause again.
const code = ref<InstanceType<typeof HeroCode> | null>(null)
async function onRelease(lock: Lock) {
  release(lock)
  await nextTick()
  code.value?.focusCall()
}
</script>

<template>
  <section class="dump-hero">
    <div class="dump-hero__wrap">
      <FeatureIntro class="dump-hero__intro" feature="dumps" layout="row" app-href="#screen" title="One dump() breaks the answer. Send it somewhere else">
        <template #text>Buggregator catches <code>dump()</code>, <code>dd()</code> and <code>ray()</code>. Your page and your JSON stay as they were.</template>
      </FeatureIntro>

      <div class="dump-hero__panel">
        <div class="dump-hero__top">
          <div class="dump-hero__switch">
            <span>Dumps go to</span>
            <SegmentedButtons v-model="destination" class="dump-hero__segments" :options="DESTINATIONS" label="Where dumps go" />
          </div>
          <p class="dump-hero__story" aria-live="polite"><RichText :text="story" /></p>
        </div>
        <div class="dump-hero__stage">
          <HeroCode ref="code" class="dump-hero__code" :call="state.call" @pick="pickCall" />
          <ShopPhone class="dump-hero__phone" :screen="screen" />
          <HeroFeed class="dump-hero__feed" :state="state" @release="onRelease" />
        </div>
      </div>
      <p class="dump-hero__note">Real answers of one PHP page, byte by byte. Change line 11 and see what arrives.</p>
    </div>
  </section>
</template>

<style scoped>
.dump-hero {
  padding: var(--feature-hero-top) 0 56px;
  background: radial-gradient(ellipse 60% 50% at 60% 0, rgba(34, 211, 238, 0.06), transparent 70%) theme('colors.landing-deepest');
}

.dump-hero__wrap {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 32px;
}

.dump-hero__intro {
  --title-width: 18em;
  --intro-title-gap: 10px;
}

.dump-hero__intro :deep(h1) {
  text-wrap: balance;
}

.dump-hero__panel {
  margin-top: 24px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: #0d1320;
}

.dump-hero__top {
  display: flex;
  gap: 12px 28px;
  align-items: center;
  min-height: 78px;
  padding: 14px 20px;
  border-bottom: 1px solid theme('colors.landing-border');
  background: theme('colors.landing-surface');
}

.dump-hero__switch {
  display: flex;
  flex: none;
  gap: 12px;
  align-items: center;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.dump-hero__story {
  flex: 1;
  font-size: 15px;
  line-height: 1.5;
  color: theme('colors.code.text');
}

.dump-hero__stage {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) 272px minmax(0, 1fr);
  height: 462px;
}

.dump-hero__phone {
  border: solid #374151;
  border-width: 0 1px;
}

.dump-hero__note {
  margin-top: 14px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 1199px) {
  .dump-hero__stage {
    grid-template-columns: minmax(0, 1fr) 250px;
    height: auto;
  }

  .dump-hero__phone {
    border-right: 0;
  }

  .dump-hero__feed {
    grid-column: 1 / -1;
    height: 380px;
    border-top: 1px solid #374151;
  }
}

@media (max-width: 899px) {
  .dump-hero__top {
    flex-direction: column;
    align-items: flex-start;
  }

  .dump-hero__story {
    flex: none;
    min-height: 68px;
  }
}

@media (max-width: 767px) {
  .dump-hero {
    padding: var(--feature-hero-top) 0 44px;
  }

  .dump-hero__wrap {
    padding: 0 16px;
  }

  .dump-hero__top {
    padding: 12px 14px;
  }

  .dump-hero__switch {
    width: 100%;
  }

  .dump-hero__switch > span {
    display: none;
  }

  .dump-hero__segments {
    display: flex;
    flex: 1;
  }

  .dump-hero__segments :deep(button) {
    flex: 1;
  }

  .dump-hero__story {
    min-height: 92px;
  }

  .dump-hero__stage {
    display: flex;
    flex-direction: column;
  }

  /* What broke comes first, then the line that did it. */
  .dump-hero__phone {
    order: -1;
    border: 0;
    border-bottom: 1px solid #374151;
  }

  .dump-hero__feed {
    height: 400px;
  }
}
</style>
