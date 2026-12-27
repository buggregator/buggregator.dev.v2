<script setup lang="ts">
import BrandBug from '~/components/brand/BrandBug.vue'

// The end of every page (#12368): a sea of braces. The languages are floats (the
// orange one is the language you read), a beetle swims by, the license lies under
// the last waves. The wave tiles come from scripts/brand/scenes.cjs.
const { t } = useI18n()
const languages = useLanguageLinks()
const year = new Date().getFullYear()

// It moves when you come to it and calms down in a quarter of a minute.
const sea = ref<HTMLElement | null>(null)
const isOnScreen = useOnScreen(sea)
</script>

<template>
  <div ref="sea" class="sea" :class="{ 'is-away': !isOnScreen }">
    <i class="sea__wave sea__wave--1" />
    <i class="sea__wave sea__wave--2 sea__wave--pale" />
    <div class="sea__swim" aria-hidden="true"><BrandBug class="sea__bug" /></div>
    <i class="sea__wave sea__wave--3" />

    <nav class="sea__langs" :aria-label="t('footer.language')">
      <NuxtLink
        v-for="loc in languages"
        :key="loc.code"
        :to="loc.href"
        :hreflang="loc.code"
        :lang="loc.code"
        :title="loc.name"
        :aria-current="loc.current ? 'true' : undefined"
        class="sea__lang"
      >
        <span class="sea__float">{{ loc.code.toUpperCase() }}</span>
      </NuxtLink>
    </nav>

    <i class="sea__wave sea__wave--4 sea__wave--pale" />
    <i class="sea__wave sea__wave--5" />
    <i class="sea__wave sea__wave--6 sea__wave--pale" />
    <i class="sea__wave sea__wave--7" />

    <div class="sea__legal">
      <span>{{ t('footer.builtWith') }} <a href="https://wippy.ai" target="_blank" rel="noopener">Wippy</a></span>
      <a href="https://github.com/buggregator/server/blob/master/LICENSE" target="_blank" rel="noopener">{{ t('footer.license') }}</a>
      <span>&copy; {{ year }} Buggregator</span>
    </div>
  </div>
</template>

<style scoped>
/* One wave is --p long, and so is a column of the last line: each of its words
   lies under a crest. */
.sea {
  --p: min(416px, calc((100vw - 64px) / 3));
  position: relative;
  height: 348px;
  margin-top: 8px;
  overflow: hidden;
  font-family: "DM Sans", sans-serif;
}

.sea__wave {
  position: absolute;
  right: -40px;
  left: -40px;
  height: 160px;
  background: url("/brand/footer-wave.svg") calc(50% + var(--x, 0px)) 0 / var(--p) 160px repeat-x;
  pointer-events: none;
  animation: sea-swell var(--t, 11s) ease-in-out both;
}

.sea__wave--pale {
  background-image: url("/brand/footer-wave-2.svg");
}

.sea__wave--1 { top: 44px; --t: 15s; }
.sea__wave--2 { top: 70px; --x: calc(var(--p) / 2); --t: 12s; animation-direction: reverse; }
.sea__wave--3 { top: 98px; --t: 14s; }
.sea__wave--4 { top: 136px; --x: calc(var(--p) / 2 - 78px); --t: 10s; animation-direction: reverse; }
.sea__wave--5 { top: 164px; --x: -36px; --t: 12s; }
.sea__wave--6 { top: 192px; --x: calc(var(--p) / 2); --t: 11s; animation-direction: reverse; }
.sea__wave--7 { top: 220px; --t: 13s; }

@keyframes sea-swell {
  from { transform: translate(-12px, 2px); }
  to { transform: translate(12px, -3px); }
}

/* A beetle swims in between the waves and stays there. */
.sea__swim {
  position: absolute;
  top: 74px;
  left: 0;
  width: 100%;
  pointer-events: none;
  transform: translateX(20%);
  animation: sea-swim 15s ease-out;
}

.sea__bug {
  --bug: var(--blue-400);
  --bug-paper: var(--bg-soft);
  display: block;
  width: 54px;
  height: 54px;
  animation: sea-stroke 2.6s ease-in-out 6 alternate both;
}

@keyframes sea-swim {
  from { transform: translateX(-80px); }
}

@keyframes sea-stroke {
  from { transform: translateY(5px) rotate(4deg); }
  to { transform: translateY(-3px) rotate(12deg); }
}

.sea__langs {
  position: absolute;
  top: 0;
  left: 50%;
  display: flex;
  align-items: flex-end;
  gap: 6px;
  height: 194px;
  transform: translateX(-50%);
}

/* The keyboard is here: the floats come out of the water with their outline. */
.sea__langs:has(:focus-visible) {
  z-index: 1;
}

.sea a:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
  border-radius: 8px;
}

.sea__lang {
  display: grid;
  align-items: end;
  width: 64px;
  height: 98px;
  text-decoration: none;
}

/* A float has the shape of the beetle's back and a lamp on a mast. */
.sea__float {
  position: relative;
  display: block;
  height: 68px;
  padding-top: 10px;
  border: 2px solid var(--line-strong);
  border-radius: 8px 8px 30px 30px;
  background: var(--surface);
  font-size: 15.5px;
  font-weight: 600;
  line-height: 20px;
  text-align: center;
  color: var(--text);
  transition: transform 180ms ease, border-color 180ms ease;
  animation: sea-float 4.4s ease-in-out 3 alternate both;
}

.sea__float::before,
.sea__float::after {
  content: "";
  position: absolute;
  bottom: 100%;
  left: 50%;
  background: var(--line-strong);
  transition: background-color 180ms ease;
}

.sea__float::before { width: 2px; height: 14px; margin-left: -1px; }
.sea__float::after { width: 8px; height: 8px; margin: 0 0 12px -4px; border-radius: 50%; }
.sea__lang:hover .sea__float::before,
.sea__lang:hover .sea__float::after { background: var(--link); }

.sea__lang:nth-child(2) .sea__float { animation-duration: 5.2s; animation-direction: alternate-reverse; }
.sea__lang:nth-child(3) .sea__float { animation-duration: 4.8s; animation-delay: -2s; }

@keyframes sea-float {
  from { translate: 0 2px; }
  to { translate: 0 -3px; }
}

.sea__lang:hover .sea__float {
  border-color: var(--link);
  transform: translateY(-5px);
}

/* The language you read: orange and higher out of the water. */
.sea__lang[aria-current] .sea__float {
  height: 78px;
  border-color: var(--accent);
  background: var(--accent);
  font-weight: 700;
  color: var(--on-accent);
}

.sea__lang[aria-current] .sea__float::before,
.sea__lang[aria-current] .sea__float::after { background: var(--accent); }

.sea__legal {
  position: absolute;
  bottom: 20px;
  left: 50%;
  display: grid;
  grid-template-columns: repeat(3, var(--p));
  justify-items: center;
  align-items: center;
  font-size: 14.5px;
  color: var(--text-2);
  transform: translateX(-50%);
}

.sea__legal a {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  min-width: 44px;
  min-height: 44px;
  color: var(--text);
  text-decoration: none;
}

.sea__legal a:hover {
  color: var(--link);
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* The last line wraps under the waves. */
@media (max-width: 899px) {
  .sea {
    --p: 416px;
    height: 372px;
  }

  .sea__swim {
    transform: translateX(6%);
  }

  .sea__legal {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0 24px;
    width: 100%;
    padding: 0 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sea *,
  .sea *::before,
  .sea *::after {
    animation: none;
    transition: none;
  }
}
</style>
