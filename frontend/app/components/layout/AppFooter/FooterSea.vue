<script setup lang="ts">
import BrandBug from '~/components/brand/BrandBug.vue'

// The end of every page (#12368): a sea of braces. The author sails in a brace
// turned over, the SeguriScan badge rides a raft, the languages are floats (the
// orange one is the language you read), the license lies under the last waves.
// The tiles and hulls come from scripts/brand/scenes.cjs.
const { t } = useI18n()
const languages = useLanguageLinks()
const year = new Date().getFullYear()
</script>

<template>
  <div class="sea">
    <i class="sea__wave sea__wave--1" />
    <i class="sea__wave sea__wave--2 sea__wave--pale" />
    <div class="sea__swim" aria-hidden="true"><BrandBug class="sea__bug" /></div>
    <i class="sea__wave sea__wave--3" />

    <div class="sea__things">
      <div class="sea__thing sea__thing--boat">
        <a href="https://linkedin.com/in/butschster" target="_blank" rel="noopener" class="sea__boat">
          <span class="sea__skipper">
            <img src="https://avatars.githubusercontent.com/u/773481?v=4" alt="" width="44" height="44" loading="lazy">
          </span>
          <span class="sea__hull">
            <span class="sea__name">
              Pavel Buchnev
              <svg class="sea__in" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </span>
            <span class="sea__role">{{ t('footer.creator') }}</span>
          </span>
          <span class="sr-only">(LinkedIn, {{ t('footer.newTab') }})</span>
        </a>
      </div>

      <!-- SeguriScan badge (#9012): the dark variant, the footer is dark. -->
      <div class="sea__thing sea__thing--raft">
        <a
          href="https://intruforce.com/seguriscan?utm_source=buggregator.dev&utm_medium=badge&utm_campaign=seguriscan_badge&utm_content=v2"
          target="_blank"
          rel="nofollow noopener"
          class="sea__raft"
        >
          <img
            src="https://intruforce.com/badge/seguriscan-en-dark.svg"
            width="212"
            height="45"
            alt="External exposure monitored by SeguriScan"
            loading="lazy"
          >
          <span class="sr-only">({{ t('footer.newTab') }})</span>
        </a>
      </div>

      <nav class="sea__thing sea__thing--langs" :aria-label="t('footer.language')">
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
    </div>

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
/* One wave is --p long, and so is a column: the wave before the things (4)
   always has its crest beside them, a line of the license always lies under one. */
.sea {
  --p: min(416px, calc((100vw - 64px) / 3));
  position: relative;
  height: 340px;
  margin-top: 8px;
  overflow: hidden;
  font-family: "DM Sans", sans-serif;
}

.sea__wave,
.sea__thing::before,
.sea__thing::after {
  content: "";
  position: absolute;
  right: -40px;
  left: -40px;
  height: 160px;
  background: url("/brand/footer-wave.svg") calc(50% + var(--x, 0px)) 0 / var(--p) 160px repeat-x;
  pointer-events: none;
  animation: sea-swell var(--t, 11s) ease-in-out infinite alternate;
}

.sea__wave--pale,
.sea__thing::before {
  background-image: url("/brand/footer-wave-2.svg");
}

.sea__wave--1 { top: 44px; --t: 15s; }
.sea__wave--2 { top: 70px; --x: calc(var(--p) / 2); --t: 12s; animation-direction: alternate-reverse; }
.sea__wave--3 { top: 98px; --t: 14s; }
.sea__wave--4 { top: 136px; --x: calc(var(--p) / 2 - 78px); --t: 10s; animation-direction: alternate-reverse; }
.sea__wave--5 { top: 164px; --x: -36px; --t: 12s; }
.sea__wave--6 { top: 192px; --x: calc(var(--p) / 2); --t: 11s; animation-direction: alternate-reverse; }
.sea__wave--7 { top: 220px; --t: 13s; }

@keyframes sea-swell {
  from { transform: translate(-12px, 2px); }
  to { transform: translate(12px, -3px); }
}

/* A beetle swims by between the waves, once in a minute and a half. */
.sea__swim {
  position: absolute;
  top: 74px;
  left: 0;
  width: 100%;
  pointer-events: none;
  transform: translateX(34%);
  animation: sea-swim 90s linear -32s infinite;
}

.sea__bug {
  --bug: var(--blue-400);
  --bug-paper: var(--bg-soft);
  display: block;
  width: 54px;
  height: 54px;
  animation: sea-stroke 2.6s ease-in-out infinite alternate;
}

@keyframes sea-swim {
  from { transform: translateX(-80px); }
  to { transform: translateX(calc(100% + 20px)); }
}

@keyframes sea-stroke {
  from { transform: translateY(5px) rotate(4deg); }
  to { transform: translateY(-3px) rotate(12deg); }
}

/* What floats. */
.sea__things {
  position: absolute;
  top: 0;
  left: 50%;
  display: grid;
  grid-template-columns: repeat(3, var(--p));
  transform: translateX(-50%);
}

/* The keyboard is here: the thing comes out of the water with its outline. */
.sea__things:has(:focus-visible) {
  z-index: 1;
}

.sea__thing {
  display: flex;
  justify-content: center;
  align-items: flex-end;
  height: 206px;
}

.sea__thing::before,
.sea__thing::after {
  display: none;
}

@keyframes sea-bob {
  from { transform: translateY(3px) rotate(-0.8deg); }
  to { transform: translateY(-3px) rotate(0.8deg); }
}

.sea a:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
  border-radius: 8px;
}

.sea__boat,
.sea__raft {
  animation: sea-bob 5s ease-in-out infinite alternate;
}

.sea__raft {
  animation: sea-float 3.8s ease-in-out infinite alternate;
}

.sea__boat {
  display: grid;
  justify-items: center;
  width: 264px;
  color: var(--text);
  text-decoration: none;
}

.sea__skipper {
  position: relative;
  padding: 0 22px;
}

.sea__skipper img {
  width: 44px;
  height: 44px;
  margin-bottom: 6px;
  border-radius: 50%;
  background: var(--surface-2);
  object-fit: cover;
}

/* His own braces. */
.sea__skipper::before,
.sea__skipper::after {
  content: "";
  position: absolute;
  top: -4px;
  width: 17px;
  height: 52px;
  background: var(--blue-400);
  -webkit-mask: var(--sea-brace) center / contain no-repeat;
  mask: var(--sea-brace) center / contain no-repeat;
  transition: transform 180ms ease;
}

.sea__skipper {
  --sea-brace: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-126 -214 140 428'%3E%3Cpath d='M-111-200C-67-188-54-158-54-109V-68Q-54-6 0 0Q-54 6-54 68V109C-54 158-67 188-111 200' fill='none' stroke='%23000' stroke-width='30' stroke-linecap='round'/%3E%3C/svg%3E");
}

.sea__skipper::before { left: 0; transform: scaleX(-1); }
.sea__skipper::after { right: 0; }
.sea__boat:hover .sea__skipper::before { transform: translateX(-4px) scaleX(-1); }
.sea__boat:hover .sea__skipper::after { transform: translateX(4px); }

.sea__hull {
  width: 264px;
  height: 112px;
  padding-top: 7px;
  background: url("/brand/footer-boat.svg") center / 100% 100% no-repeat;
  text-align: center;
}

.sea__name {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  font-size: 15.5px;
  font-weight: 600;
  line-height: 21px;
}

.sea__boat:hover .sea__name {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.sea__in {
  width: 14px;
  height: 14px;
  color: var(--link);
}

.sea__role {
  display: block;
  font-size: 13.5px;
  line-height: 18px;
  color: var(--text-2);
}

.sea__raft {
  display: grid;
  justify-items: center;
  width: 264px;
  height: 109px;
  background: url("/brand/footer-raft.svg") bottom / 264px 64px no-repeat;
  line-height: 0;
}

.sea__thing--langs {
  gap: 6px;
  height: 194px;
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
  animation: sea-float 4.4s ease-in-out infinite alternate;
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
  bottom: 14px;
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

/* No room for three abreast: they sail one behind the other, each with a wave
   of its own before it. */
@media (max-width: 899px) {
  .sea {
    --p: 416px;
    height: auto;
    padding: 24px 0 14px;
  }

  .sea__wave--4,
  .sea__wave--5,
  .sea__wave--6,
  .sea__wave--7 {
    display: none;
  }

  .sea__things {
    position: relative;
    left: auto;
    display: block;
    transform: none;
  }

  .sea__swim {
    transform: translateX(6%);
  }

  .sea__things:has(:focus-visible) {
    z-index: auto;
  }

  .sea__thing {
    position: relative;
    z-index: 0;
    height: auto;
    padding-top: 26px;
  }

  .sea__thing::before {
    z-index: -1;
    display: block;
    top: var(--back);
    --x: calc(var(--p) / 2 + 40px);
    --t: 13s;
  }

  .sea__thing::after {
    display: block;
    top: calc(100% - var(--low));
    --x: calc(var(--p) / 2 - 78px);
    background:
      url("/brand/footer-wave-2.svg") calc(50% - 40px) 30px / var(--p) 160px repeat-x,
      url("/brand/footer-wave.svg") calc(50% + var(--x)) 0 / var(--p) 160px repeat-x;
  }

  .sea__thing--boat { --back: 80px; --low: 72px; padding-top: 46px; }
  .sea__thing--raft { --back: 38px; --low: 62px; margin-top: 2px; }
  .sea__thing--langs { --back: 50px; --low: 54px; margin-top: 6px; }

  .sea__thing:focus-within::after {
    z-index: -1;
  }

  .sea__legal {
    position: relative;
    bottom: auto;
    left: auto;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0 24px;
    margin-top: 40px;
    padding: 0 16px;
    transform: none;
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
