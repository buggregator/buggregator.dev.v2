<script setup lang="ts">
import FeatureIntro from '~/components/features/page/FeatureIntro.vue'
import EmailFacts from '~/components/features/email/EmailFacts.vue'
import EmailInbox from '~/components/features/email/EmailInbox.vue'
import EmailViewer from '~/components/features/email/EmailViewer.vue'
import type { DemoMail } from '~/data/email-demo'

// The hero of /features/email-testing: the inbox of a made-up shop.
const props = defineProps<{ mails: DemoMail[] }>()

const selected = ref(props.mails[0]!.id)
const mail = computed(() => props.mails.find(m => m.id === selected.value)!)
</script>

<template>
  <section class="email-hero">
    <div class="email-hero__grid">
      <div class="email-hero__left">
        <FeatureIntro
          feature="email"
          title="See every email your app sends. Nobody else will."
          text="Point your app at port 1025. Each mail opens the way a customer would see it, on a wide screen and on a phone."
        />
        <EmailInbox v-model="selected" :mails="mails" />
      </div>
      <div class="email-hero__right">
        <EmailViewer :mail="mail" />
        <EmailFacts :mail="mail" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.email-hero {
  padding: var(--feature-hero-top) 0 60px;
}

.email-hero__grid {
  display: grid;
  grid-template-columns: minmax(0, 372px) minmax(0, 1fr);
  gap: 48px;
  align-items: start;
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 32px;
}

.email-hero__left {
  display: grid;
  gap: 26px;
}

.email-hero__right {
  min-width: 0;
}

/* The flight of letters goes over the demo. */
@media (min-width: 900px) {
  .email-hero__right {
    margin-top: 150px;
  }
}

@media (max-width: 1279px) {
  .email-hero__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 32px;
  }

  .email-hero__left {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 36px;
    align-items: start;
  }
}

@media (max-width: 899px) {
  .email-hero__left {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }
}

@media (max-width: 767px) {
  .email-hero {
    padding: var(--feature-hero-top) 0 44px;
  }

  .email-hero__grid {
    gap: 18px;
    padding: 0 16px;
  }
}
</style>
