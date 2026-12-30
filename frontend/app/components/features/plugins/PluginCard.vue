<script setup lang="ts">
import PluginBlock from '~/components/features/plugins/PluginBlock.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import type { CardPart, PluginCard } from '~/data/plugins-demo'

// A plugin's card as the app draws it (plugin-card.vue of the frontend): the
// tile, the title, the labels and the blocks one under another. `lit`: the part
// the page speaks about.
defineProps<{ card: PluginCard, lit?: CardPart }>()
</script>

<template>
  <article class="plugin-card" :aria-label="card.title">
    <header class="plugin-card__head">
      <span class="plugin-card__tile"><FeatureIcon name="agent" /></span>
      <div>
        <h3 class="plugin-card__title" :class="{ 'is-lit': lit === 'title' }">{{ card.title }}</h3>
        <p class="plugin-card__labels" :class="{ 'is-lit': lit === 'labels' }">
          <span v-for="label in card.labels" :key="label.text" class="plugin-card__label" :class="label.color && `plugin-card__label--${label.color}`">{{ label.text }}</span>
          <span class="plugin-card__label">plugin {{ card.plugin }}</span>
        </p>
      </div>
    </header>
    <PluginBlock v-for="(block, i) in card.blocks" :key="i" :block="block" :class="{ 'is-lit': lit === block.type }" />
  </article>
</template>

<style scoped>
.plugin-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  color: var(--text);
}

.plugin-card__head {
  display: flex;
  gap: 10px;
}

/* The violet of plugins in the app. */
.plugin-card__tile {
  --icon-size: 17px;
  --icon-accent: currentColor;
  --plugin: #6366f1;

  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--plugin) 18%, var(--surface));
  color: color-mix(in srgb, var(--plugin) 60%, var(--text));
}

.plugin-card__title {
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
  letter-spacing: 0;
  overflow-wrap: anywhere;
}

.plugin-card__labels {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  width: fit-content;
  margin-top: 4px;
}

.plugin-card__label {
  padding: 0 6px;
  border-radius: 5px;
  background: var(--surface-2);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
  line-height: 19px;
  overflow-wrap: anywhere;
  color: var(--text-2);
}

.plugin-card__label--red { background: var(--err-bg); color: var(--err); }
.plugin-card__label--yellow { background: var(--warn-bg); color: var(--warn); }
.plugin-card__label--green { background: var(--ok-bg); color: var(--ok); }
.plugin-card__label--blue { background: var(--info-bg); color: var(--info); }

.is-lit {
  border-radius: 6px;
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}
</style>
