<script setup lang="ts">
import FeaturePicture from '~/components/home/FeaturePicture.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { homeFeature, type HomeFeatureGroup } from '~/data/home-features'

// One question and the tools that answer it. The picture on top shows the tool
// under the pointer or with the focus, the first one to begin with.
const props = defineProps<{ group: HomeFeatureGroup }>()
const { t } = useI18n()
const features = props.group.features.map(homeFeature)
const shown = ref(props.group.features[0]!)
</script>

<template>
  <div class="q">
    <h3>{{ t(`home.features.groups.${group.id}`) }}</h3>
    <div class="mini" aria-hidden="true"><FeaturePicture :feature="shown" /></div>
    <ul>
      <li v-for="f in features" :key="f.id">
        <NuxtLink :to="f.to" :class="{ 'is-on': shown === f.id }" @pointerenter="shown = f.id" @focus="shown = f.id">
          <FeatureIcon :name="f.icon" class="ico" />
          <b>{{ f.label }}<span v-if="f.isNew" class="fresh">{{ t('featureMenu.new') }}</span></b>
          <small>{{ t(`home.features.items.${f.id}`) }}</small>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>
