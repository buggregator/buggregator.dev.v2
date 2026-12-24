<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'

// The order page of the shop on Anna's phone. It knows only what the
// WebSocket brought: «Shipped» once the event arrived.
const props = defineProps<{
  isDelivered: boolean
  // The order was shipped: the page is right or late.
  isSent: boolean
}>()

const steps = computed(() => [
  { name: 'Paid', note: '12:12' },
  { name: 'Packed', note: '12:31' },
  { name: 'Shipped', note: props.isDelivered ? '12:47, NW20418DE' : '' },
  { name: 'Delivered', note: '' },
])
const done = computed(() => props.isDelivered ? 3 : 2)
const freshness = computed(() => props.isDelivered ? 'up to date' : props.isSent ? 'out of date' : '')
</script>

<template>
  <div class="customer">
    <h2>What Anna sees <span>{{ freshness }}</span></h2>
    <div class="customer__phone">
      <div class="customer__screen">
        <div class="customer__status" aria-hidden="true"><span>12:47</span><FeatureIcon name="wifi" /></div>
        <p class="customer__shop"><img src="/features/email/mark.svg" width="20" height="20" alt="">Northwind</p>
        <h3>Order NW-20418</h3>
        <p class="customer__sum">4 items, €84.50</p>
        <ol class="customer__way">
          <li v-for="(step, i) in steps" :key="step.name" :class="{ 'is-done': i < done, 'is-current': i === done - 1 }">
            <FeatureIcon v-if="i < done" name="check" />{{ step.name }}<small>{{ step.note }}</small>
          </li>
        </ol>
        <p class="customer__news" :class="{ 'customer__news--good': isDelivered }">{{ isDelivered ? 'Your parcel is on its way.' : 'We are packing your order.' }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.customer {
  align-items: center;
}

.customer h2 {
  align-self: stretch;
}

.customer h2 span {
  font-size: 13px;
  font-weight: 400;
  color: theme('colors.on-dark.secondary');
}

.customer__phone {
  flex: 1;
  width: 232px;
  padding: 8px;
  border-radius: 38px;
  background: #0b0d12;
  box-shadow: 0 0 0 1px #4b5563;
}

.customer__screen {
  position: relative;
  height: 100%;
  padding: 0 16px;
  overflow: hidden;
  border-radius: 31px;
  background: #f5f0e6;
  font-family: Helvetica, Arial, sans-serif;
  font-size: 14px;
  line-height: 1.45;
  color: #22302b;
}

.customer__status {
  --icon-size: 14px;

  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 36px;
  padding: 4px 8px 0;
  font-family: "DM Sans", sans-serif;
  font-size: 12.5px;
  font-weight: 600;
}

.customer__shop {
  display: flex;
  gap: 7px;
  align-items: center;
  margin: 6px 0 12px;
  font-family: Georgia, serif;
  font-weight: 700;
  color: #1f3d36;
}

.customer__screen h3 {
  font-family: Georgia, serif;
  font-size: 21px;
  font-weight: 700;
  line-height: 1.2;
  color: #1f3d36;
}

.customer__sum {
  margin-top: 2px;
  font-size: 12.5px;
  color: #4d5a53;
}

.customer__way {
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.customer__way li {
  position: relative;
  padding: 0 0 19px 32px;
  line-height: 22px;
  color: #5d6a63;
}

.customer__way li::before {
  position: absolute;
  top: 1px;
  left: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #dcd2bd;
  content: "";
}

.customer__way li:not(:last-child)::after {
  position: absolute;
  top: 21px;
  bottom: -1px;
  left: 9px;
  width: 2px;
  background: #dcd2bd;
  content: "";
}

.customer__way .is-done {
  font-weight: 700;
  color: #22302b;
}

.customer__way .is-done::before,
.customer__way .is-done:not(.is-current)::after {
  background: #1f3d36;
}

.customer__way .feature-icon {
  --icon-size: 14px;

  position: absolute;
  top: 4px;
  left: 3px;
  color: #fff;
}

.customer__way .feature-icon :deep(svg) {
  stroke-width: 3;
}

.customer__way small {
  display: block;
  font-size: 12.5px;
  font-weight: 400;
  line-height: 16px;
  color: #4d5a53;
}

.customer__news {
  position: absolute;
  right: 16px;
  bottom: 18px;
  left: 16px;
  padding: 9px 12px;
  border-radius: 8px;
  background: #e6dfd0;
  font-size: 12.5px;
  color: #3d4a43;
}

.customer__news--good {
  background: #1f3d36;
  color: #fff;
}

@media (max-width: 767px) {
  .customer__phone {
    width: 100%;
    padding: 0;
    border-radius: 12px;
    background: none;
    box-shadow: none;
  }

  .customer__screen {
    height: auto;
    padding: 14px 16px;
    border-radius: 12px;
  }

  .customer__status,
  .customer__way small {
    display: none;
  }

  .customer__shop {
    margin-top: 0;
  }

  .customer__way {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    margin: 16px 0 14px;
  }

  .customer__way li {
    padding: 28px 4px 0 0;
    font-size: 12.5px;
    line-height: 17px;
  }

  .customer__way li:not(:last-child)::after {
    top: 10px;
    right: 1px;
    bottom: auto;
    left: 21px;
    width: auto;
    height: 2px;
  }

  .customer__news {
    position: static;
  }
}
</style>
