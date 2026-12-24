<script setup lang="ts">
import { SMS_MAX_LENGTH, SMS_SAMPLES, type SmsSampleId } from '~/data/sms-demo'

// «Type your own text» with the samples above the field. No sample is
// pressed once the visitor types.
defineProps<{ text: string, sampleId: SmsSampleId | null }>()
const emit = defineEmits<{ pick: [id: SmsSampleId], type: [text: string] }>()

const fieldId = useId()
</script>

<template>
  <div class="try">
    <label :for="fieldId" class="try__label">Type your own text</label>
    <div class="try__samples" role="group" aria-label="Examples">
      <button
        v-for="sample in SMS_SAMPLES"
        :key="sample.id"
        type="button"
        class="try__sample"
        :aria-pressed="sample.id === sampleId"
        @click="emit('pick', sample.id)"
      >
        {{ sample.label }}
      </button>
    </div>
    <textarea
      :id="fieldId"
      class="try__field"
      :value="text"
      :maxlength="SMS_MAX_LENGTH"
      spellcheck="false"
      @input="emit('type', ($event.target as HTMLTextAreaElement).value)"
    />
  </div>
</template>

<style scoped>
.try__label {
  font-size: 15px;
  font-weight: 600;
}

.try__samples {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
}

.try__sample {
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 8px;
  background: theme('colors.landing-surface');
  font-size: 13.5px;
  font-weight: 500;
  color: theme('colors.code.text');
}

.try__sample:hover {
  background: theme('colors.landing-elevated');
  color: #fff;
}

.try__sample[aria-pressed="true"] {
  border-color: theme('colors.accent.DEFAULT');
  background: theme('colors.accent.subtle');
  font-weight: 600;
  color: #fff;
}

.try__sample:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.try__field {
  display: block;
  width: 100%;
  height: 112px;
  padding: 12px 14px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 10px;
  background: theme('colors.code.bg');
  font-size: 15px;
  line-height: 1.5;
  color: #fff;
  resize: vertical;
}

.try__field:hover {
  border-color: #566072;
}

.try__field:focus {
  border-color: transparent;
  outline: 2px solid theme('colors.accent.DEFAULT');
}

@media (max-width: 767px) {
  .try__sample {
    min-height: 44px;
  }

  /* 16 px: iOS does not zoom into the field. */
  .try__field {
    font-size: 16px;
  }
}
</style>
