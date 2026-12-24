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
  font-size: 17px;
  font-weight: 700;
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
  border-radius: var(--r);
  font-size: 14.5px;
  font-weight: 500;
  color: var(--text-2);
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
}

.try__sample:hover {
  color: var(--text);
  background: var(--surface-2);
}

.try__sample[aria-pressed="true"] {
  color: var(--text);
  background: var(--info-bg);
  box-shadow: inset 0 0 0 2px var(--action);
}

.try__sample:focus-visible {
  outline: 3px solid var(--focus);
  outline-offset: 3px;
}

.try__field {
  display: block;
  width: 100%;
  height: 124px;
  padding: 10px 14px;
  border: 1px solid var(--line-strong);
  border-radius: var(--r);
  font-size: 16px;
  line-height: 1.5;
  color: var(--text);
  background: var(--surface);
  resize: vertical;
}

.try__field:hover {
  border-color: var(--link);
}

.try__field:focus {
  border-color: var(--focus);
  outline: 3px solid var(--focus);
  outline-offset: -1px;
}

@media (max-width: 767px) {
  .try__sample {
    min-height: 44px;
  }
}
</style>
