<script setup lang="ts">
import EmailFrame from '~/components/features/email/EmailFrame.vue'
import InviteCalendar from '~/components/features/email/InviteCalendar.vue'
import WatchFrame from '~/components/features/email/WatchFrame.vue'
import WatchLetter from '~/components/features/email/WatchLetter.vue'
import type { DemoMail } from '~/data/email-demo'

// The parts of one mail, each as the client that picks it shows it.
defineProps<{ mail: DemoMail }>()
</script>

<template>
  <div>
    <div class="versions">
      <article>
        <h3>Text</h3><code>text/plain</code>
        <div class="versions__box"><pre>{{ mail.text.trim() }}</pre></div>
      </article>
      <article>
        <h3>Apple Watch</h3><code>text/watch-html</code>
        <div class="versions__box versions__box--watch">
          <WatchFrame><WatchLetter :subject="mail.subject" :time="mail.time" /></WatchFrame>
        </div>
      </article>
      <article>
        <h3>HTML Preview</h3><code>text/html</code>
        <EmailFrame class="versions__box versions__box--html" :html="mail.html" :width="375" title="The HTML version on a phone" />
      </article>
      <article>
        <h3>Calendar</h3><code>text/calendar</code>
        <div class="versions__box"><InviteCalendar /></div>
      </article>
    </div>
    <p class="versions__more">An AMP version, a bounce report and a read receipt get a tab of their own too.</p>
  </div>
</template>

<style scoped>
.versions {
  display: grid;
  grid-template-columns: 0.84fr 0.92fr 0.93fr 1.31fr;
  gap: 20px;
}

.versions article {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.versions h3 {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
}

.versions h3 + code {
  margin-bottom: 14px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  color: theme('colors.on-dark.secondary');
}

.versions__box {
  display: grid;
  flex: 1;
  min-height: 500px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-surface');
}

.versions__box pre {
  margin: 0;
  padding: 18px;
  background: theme('colors.code.bg');
  font-family: "JetBrains Mono", monospace;
  font-size: 12.5px;
  font-variant-ligatures: none;
  line-height: 1.7;
  white-space: pre-wrap;
  color: theme('colors.code.text');
  overflow-wrap: anywhere;
}

.versions__box--html {
  background: #f5f0e6;
}

.versions__box--watch {
  place-items: center;
  background: radial-gradient(circle at 50% 42%, #26344f, theme('colors.landing-surface') 68%);
}

.versions__more {
  margin-top: 22px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 1279px) {
  .versions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .versions__box--watch {
    --watch-scale: 1.12;
  }
}

@media (max-width: 767px) {
  .versions {
    grid-template-columns: minmax(0, 1fr);
  }

  .versions__box {
    min-height: 200px;
  }

  .versions__box--watch,
  .versions__box--html {
    min-height: 440px;
  }
}
</style>
