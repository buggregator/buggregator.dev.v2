<script setup lang="ts">
import FeaturePicture from '~/components/home/FeaturePicture.vue'
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { homeFeature, type HomeFeatureGroup, type HomeFeatureId } from '~/data/home-features'

// One question and the tools that answer it. The picture on top shows the tool
// under the pointer or with the focus, the first one to begin with.
// A row is a link to the page of its tool; a plain click opens the window with
// the short story instead (FeatureWindow), as does Enter.
const props = defineProps<{ group: HomeFeatureGroup }>()
const emit = defineEmits<{ open: [id: HomeFeatureId] }>()
const { t } = useI18n()
const features = props.group.features.map(homeFeature)
const shown = ref(props.group.features[0]!)

// Ctrl, Cmd, Shift or the middle button: a tab of its own, as with any link.
function onClick(e: MouseEvent, id: HomeFeatureId) {
  if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  emit('open', id)
}
</script>

<template>
  <div class="q">
    <h3>{{ t(`home.features.groups.${group.id}`) }}</h3>
    <div class="mini" aria-hidden="true"><FeaturePicture :feature="shown" /></div>
    <ul>
      <li v-for="f in features" :key="f.id">
        <!-- capture: before the link itself takes the click. -->
        <NuxtLink :to="f.to" aria-haspopup="dialog" :class="{ 'is-on': shown === f.id }" @click.capture="onClick($event, f.id)" @pointerenter="shown = f.id" @focus="shown = f.id">
          <FeatureIcon :name="f.icon" class="ico" />
          <b>{{ f.label }}<span v-if="f.isNew" class="fresh">{{ t('featureMenu.new') }}</span></b>
          <small>{{ t(`home.features.items.${f.id}`) }}</small>
          <FeatureIcon name="window" class="opens" />
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>
