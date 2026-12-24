<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { DemoMail } from '~/data/email-demo'

// What Buggregator counts in a mail, and what it warns about.
const props = defineProps<{ mail: DemoMail }>()

const counts = computed(() => [
  { name: 'Size', value: props.mail.size },
  { name: 'Links', value: props.mail.links },
  { name: 'Images', value: props.mail.images },
  { name: 'Files', value: props.mail.files.length },
])
</script>

<template>
  <dl class="email-facts" data-theme="dark" aria-live="polite">
    <div v-for="{ name, value } in counts" :key="name"><dt>{{ name }}</dt><dd>{{ value }}</dd></div>
    <div>
      <dt>Insights</dt>
      <dd class="email-facts__insight" :class="{ 'email-facts__insight--warning': mail.warning }">
        <FeatureIcon :name="mail.warning ? 'alert' : 'check'" />{{ mail.warning ?? 'No issues found' }}
      </dd>
    </div>
  </dl>
</template>

<style scoped>
.email-facts {
  color: var(--text);
  display: grid;
  grid-template-columns: repeat(4, auto) minmax(0, 1.6fr);
  margin: 26px 0 0;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: theme('colors.landing-surface');
}

.email-facts div {
  padding: 13px 18px;
  border-left: 1px solid theme('colors.landing-border');
}

.email-facts div:first-child {
  border-left: 0;
}

.email-facts dt {
  font-size: 13px;
  color: theme('colors.on-dark.secondary');
}

.email-facts dd {
  margin-top: 2px;
  font-size: 15px;
  font-weight: 600;
}

.email-facts dd.email-facts__insight {
  display: flex;
  gap: 7px;
  align-items: center;
  font-size: 14.5px;
  font-weight: 500;
  line-height: 1.45;
  color: theme('colors.ok.DEFAULT');
}

.email-facts dd.email-facts__insight--warning {
  color: theme('colors.warn.DEFAULT');
}

/* Two lines are kept: a warning does not move the page. */
@media (min-width: 1280px) {
  .email-facts {
    min-height: 92px;
  }
}

@media (max-width: 1279px) {
  .email-facts {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .email-facts div:last-child {
    grid-column: 1 / -1;
    border-top: 1px solid theme('colors.landing-border');
    border-left: 0;
  }
}

@media (max-width: 767px) {
  .email-facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .email-facts div:nth-child(3) {
    border-left: 0;
  }

  .email-facts div:nth-child(n + 3) {
    border-top: 1px solid theme('colors.landing-border');
  }

  .email-facts div:last-child {
    min-height: 92px;
  }
}
</style>
