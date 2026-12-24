<script setup lang="ts">
import logoSvg from '~/assets/img/logo.svg'
import FooterAuthor from '~/components/layout/AppFooter/FooterAuthor.vue'
import FooterBadge from '~/components/layout/AppFooter/FooterBadge.vue'
import FooterStars from '~/components/layout/AppFooter/FooterStars.vue'
import FooterBugToast from '~/components/layout/AppFooter/FooterBugToast.vue'

// Brand column: the logo («catch the bug» easter egg), one line about the
// product, who made it, GitHub stars and the SeguriScan badge.
const { t } = useI18n()
const { toast, catchOne, close } = useBugCatch()

// Restart the wiggle on every click.
const wiggle = ref(false)
function onLogo() {
  catchOne()
  wiggle.value = false
  requestAnimationFrame(() => { wiggle.value = true })
}
</script>

<template>
  <div class="ft-brand">
    <button
      type="button"
      class="ft-brand__logo"
      :class="{ 'ft-brand__logo--wiggle': wiggle }"
      :aria-label="t('footer.logo')"
      @click="onLogo"
      @animationend="wiggle = false"
    >
      <img :src="logoSvg" alt="" width="159" height="30">
    </button>
    <p class="ft-brand__tagline">{{ t('footer.tagline') }}</p>
    <div class="ft-brand__who">
      <FooterAuthor />
      <FooterStars />
      <FooterBadge />
    </div>
    <FooterBugToast :toast="toast" @close="close" />
  </div>
</template>

<style scoped>
.ft-brand__logo {
  display: inline-flex;
  border-radius: 6px;
  cursor: pointer;
  transform-origin: 16% 50%;
}

.ft-brand__logo img {
  display: block;
  width: auto;
  height: 30px;
}

.ft-brand__logo:hover {
  animation: ft-wiggle 320ms ease-in-out;
}

.ft-brand__logo--wiggle {
  animation: ft-wiggle-click 320ms ease-in-out;
}

.ft-brand__logo:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 4px;
}

@keyframes ft-wiggle {
  25% { transform: rotate(-5deg); }
  75% { transform: rotate(5deg); }
}

/* Same motion under another name, so a click restarts it during hover. */
@keyframes ft-wiggle-click {
  25% { transform: rotate(-5deg); }
  75% { transform: rotate(5deg); }
}

.ft-brand__tagline {
  max-width: 300px;
  margin: 12px 0 0;
  font-family: "DM Sans", sans-serif;
  font-size: 16px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.ft-brand__who {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  margin-top: 24px;
}

/* The brand has the whole width here: the three stand side by side. */
@media (min-width: 640px) and (max-width: 1279px) {
  .ft-brand__tagline {
    max-width: 480px;
  }

  .ft-brand__who {
    flex-flow: row wrap;
    align-items: center;
    gap: 16px 40px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ft-brand__logo:hover,
  .ft-brand__logo--wiggle {
    animation: none;
  }
}
</style>
