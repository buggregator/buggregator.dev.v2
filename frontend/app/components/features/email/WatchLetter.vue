<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import { EMAIL_ICONS } from '~/components/features/email/email-icons'
import { DELIVERY_WATCH } from '~/data/email-demo'

// The delivery mail opened on the watch: the drawing of the app (frontend,
// watch-letter.vue and the document of mail-watch.ts). It scrolls as on the
// wrist, by the keyboard too.
defineProps<{ subject: string, time: string }>()
</script>

<template>
  <div class="watch-letter">
    <div class="watch-letter__scroll" tabindex="0" role="group" aria-label="The mail on the watch">
      <p class="watch-letter__small">{{ DELIVERY_WATCH.from }}</p>
      <p class="watch-letter__subject">{{ subject }}</p>
      <p class="watch-letter__small">Today, {{ time }}</p>
      <div class="watch-letter__mail">
        <p><b>{{ DELIVERY_WATCH.title }}</b><br>{{ DELIVERY_WATCH.when }}</p>
        <p>{{ DELIVERY_WATCH.where }}</p>
        <!-- A link of the mail: it leads nowhere here. -->
        <p><span class="watch-letter__link">{{ DELIVERY_WATCH.link }}</span></p>
      </div>
    </div>
    <div class="watch-letter__bar" aria-hidden="true">
      <span class="watch-letter__back"><FeatureIcon :svg="EMAIL_ICONS.back" /></span>
      <span>{{ time }}</span>
    </div>
  </div>
</template>

<style scoped>
.watch-letter {
  position: relative;
  height: 100%;
}

.watch-letter::after {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 34px;
  background: linear-gradient(transparent, #000 78%);
  content: "";
  pointer-events: none;
}

.watch-letter__scroll {
  height: 100%;
  padding: 48px 3px 34px 13px;
  overflow: hidden auto;
  overflow-wrap: anywhere;
  /* The thin scrollbar of the page (landing.css) would hide the mark below. */
  scrollbar-color: auto;
  scrollbar-width: auto;
}

.watch-letter__scroll:focus-visible {
  border-radius: 40px;
  outline: 2px solid #93c5fd;
  outline-offset: -3px;
}

/* The scroll mark of the watch, at the crown. */
.watch-letter__scroll::-webkit-scrollbar {
  width: 10px;
  background: #000;
}

.watch-letter__scroll::-webkit-scrollbar-track {
  margin: 46px 0 154px;
  border-right: 5px solid transparent;
  border-radius: 3px 8px 8px 3px;
  background: #3c4048 padding-box;
}

.watch-letter__scroll::-webkit-scrollbar-thumb,
.watch-letter__scroll::-webkit-scrollbar-thumb:hover {
  border: 0;
  border-right: 5px solid transparent;
  border-radius: 3px 8px 8px 3px;
  background: #fff padding-box;
}

@supports not selector(::-webkit-scrollbar) {
  .watch-letter__scroll {
    padding-right: 13px;
    scrollbar-width: none;
  }
}

.watch-letter__small {
  font-size: 13px;
  color: #a8adb8;
}

.watch-letter__subject {
  margin-top: 1px;
  font-weight: 650;
}

.watch-letter__mail {
  margin: 9px -3px 0 -13px;
  padding: 9px 3px 0 13px;
  border-top: 1px solid #33363d;
}

.watch-letter__mail p + p {
  margin-top: 1.27em;
}

.watch-letter__link {
  text-decoration: underline;
  text-underline-offset: 2px;
  color: #7db8ff;
}

.watch-letter__bar {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 46px;
  padding: 9px 25px 0 14px;
  background: linear-gradient(#000 70%, transparent);
  font-weight: 600;
  pointer-events: none;
}

.watch-letter__back {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #26282d;
}
</style>
