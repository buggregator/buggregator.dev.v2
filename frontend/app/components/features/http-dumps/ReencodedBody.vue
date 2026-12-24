<script setup lang="ts">
import CodeTabs from '~/components/features/page/CodeTabs.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import { REENCODED, WEBHOOK } from '~/data/http-dumps-demo'
import BodyText from './BodyText.vue'

// The body of the webhook after a decode and an encode in four languages:
// other bytes, another signature, and the line that reads the raw body.
const LANGUAGES = REENCODED.map(({ id, label }) => ({ value: id, label }))
const language = ref(REENCODED[0]!.id)
const shown = computed(() => REENCODED.find(l => l.id === language.value)!)
</script>

<template>
  <div class="reencoded">
    <div class="reencoded__head">
      <h3 aria-live="polite">{{ shown.title }}</h3>
      <SegmentedButtons v-model="language" :options="LANGUAGES" label="Language" class="reencoded__languages" />
    </div>
    <dl>
      <div>
        <dt><span>The body as it came</span><b class="reencoded__fits"><FeatureIcon name="check" />signature fits</b></dt>
        <dd><BodyText :text="shown.before" /><small>{{ WEBHOOK.signature }}</small></dd>
      </div>
      <div class="reencoded__after">
        <dt><span>{{ shown.how }}</span><b><FeatureIcon name="alert" />another signature</b></dt>
        <dd><BodyText :text="shown.after" /><small>{{ shown.signature }}</small></dd>
      </div>
    </dl>
    <div class="reencoded__fix">
      <p>Check the raw body instead</p>
      <CodeTabs :key="shown.id" :tabs="[{ id: shown.id, label: shown.label, ...shown.fix }]" label="Read the raw body" />
    </div>
  </div>
</template>

<style scoped>
.reencoded {
  --mark-bg: var(--link);

  padding: 22px 24px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.reencoded__head {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.reencoded__head h3 {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
}

.reencoded dl {
  display: grid;
  gap: 12px;
  margin: 0;
}

.reencoded dl > div {
  padding: 12px 16px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.landing-base');
}

.reencoded dt {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 12px;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 14px;
  color: theme('colors.on-dark.secondary');
}

.reencoded dt b {
  display: flex;
  gap: 6px;
  align-items: center;
  font-weight: 600;
  color: theme('colors.err.DEFAULT');
}

.reencoded dt .reencoded__fits {
  color: theme('colors.ok.DEFAULT');
}

.reencoded dd {
  margin: 0;
  font-family: "JetBrains Mono", monospace;
  font-size: 14.5px;
  font-variant-ligatures: none;
  line-height: 1.75;
  overflow-wrap: anywhere;
  color: theme('colors.code.text');
}

.reencoded dd small {
  display: block;
  margin-top: 5px;
  font-size: 12.5px;
  line-height: 1.5;
  color: theme('colors.on-dark.secondary');
}

.reencoded__after {
  --mark-bg: theme('colors.err.DEFAULT');
  --mark-color: var(--on-accent);
}

.reencoded__fix {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 10px 18px;
  align-items: center;
  margin-top: 18px;
}

.reencoded__fix p {
  font-size: 15px;
  font-weight: 600;
}

@media (max-width: 767px) {
  .reencoded {
    padding: 16px 14px;
  }

  .reencoded__head h3 {
    font-size: 24px;
  }

  .reencoded__languages {
    width: 100%;
  }

  .reencoded__languages :deep(.segments__button) {
    flex: 1;
    padding: 0 4px;
  }

  .reencoded dl > div {
    padding: 12px;
  }

  .reencoded dd {
    font-size: 13px;
  }

  .reencoded__fix {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
