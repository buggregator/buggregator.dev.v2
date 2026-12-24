<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import EmailFrame from '~/components/features/email/EmailFrame.vue'
import type { DemoMail } from '~/data/email-demo'

// The parts of one mail, each as the client that picks it shows it.
defineProps<{ mail: DemoMail }>()

const GUESTS = [{ name: 'Anna', hasAccepted: true }, { name: 'Leo', hasAccepted: false }]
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
          <div class="watch">
            <i aria-hidden="true" />
            <div>
              <time>{{ mail.time }}</time><b>Parcel on Monday</b><br>28 Dec, 09:00 to 11:00<br><br>8 Harbour Street, flat 3
            </div>
          </div>
        </div>
      </article>
      <article>
        <h3>HTML Preview</h3><code>text/html</code>
        <EmailFrame class="versions__box versions__box--html" :html="mail.html" :width="375" title="The HTML version on a phone" />
      </article>
      <article>
        <h3>Invite</h3><code>application/ics</code>
        <div class="versions__box">
          <div class="invite">
            <div class="invite__top"><span class="invite__day"><small>DEC</small>28</span><b>Delivery of order NW-20418</b></div>
            <dl>
              <div><dt>When</dt><dd>Mon, 28 Dec 2026,<br>09:00 – 11:00 (CET)</dd></div>
              <div><dt>Where</dt><dd>8 Harbour Street, flat 3</dd></div>
              <div><dt>Organizer</dt><dd>Northwind Delivery</dd></div>
              <div>
                <dt>Guests</dt>
                <dd>
                  <span v-for="guest in GUESTS" :key="guest.name">{{ guest.name }}
                    <span v-if="guest.hasAccepted" class="invite__yes"><FeatureIcon name="check" />Accepted</span>
                    <span v-else class="invite__open">No answer</span>
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </article>
    </div>
    <p class="versions__more">An AMP version, a bounce report and a read receipt get a tab of their own too.</p>
  </div>
</template>

<style scoped>
.versions {
  display: grid;
  grid-template-columns: 1fr 0.82fr 1fr 1.18fr;
  gap: 22px;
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
  height: 430px;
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
  display: block;
  background: #f5f0e6;
}

.versions__box--watch {
  isolation: isolate;
  place-items: center;
}

.versions__more {
  margin-top: 22px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.watch {
  position: relative;
  width: 176px;
  height: 212px;
  padding: 13px;
  border-radius: 46px;
  background: var(--code-bg);
  box-shadow: 0 0 0 2px #5a606b, 0 0 0 5px #23272f;
}

/* The strap. */
.watch::before,
.watch::after {
  position: absolute;
  right: 28px;
  left: 28px;
  z-index: -1;
  height: 76px;
  background: #343a45;
  content: "";
}

.watch::before {
  bottom: calc(100% - 4px);
  border-radius: 12px 12px 0 0;
}

.watch::after {
  top: calc(100% - 4px);
  border-radius: 0 0 12px 12px;
}

.watch > i {
  position: absolute;
  top: 58px;
  right: -9px;
  width: 8px;
  height: 32px;
  border-radius: 0 4px 4px 0;
  background: #5a606b;
}

.watch > div {
  height: 100%;
  padding: 20px 16px;
  border-radius: 34px;
  background: #000;
  font-size: 14.5px;
  line-height: 1.35;
}

.watch time {
  display: block;
  margin-bottom: 9px;
  font-size: 13px;
  text-align: right;
  color: var(--text-2);
}

.invite {
  padding: 20px;
  font-size: 14.5px;
  line-height: 1.5;
}

.invite__top {
  display: flex;
  gap: 14px;
  align-items: center;
  margin-bottom: 16px;
}

.invite__day {
  flex: none;
  width: 56px;
  overflow: hidden;
  border-radius: 9px;
  background: #fff;
  font-size: 22px;
  font-weight: 700;
  line-height: 36px;
  text-align: center;
  color: #111;
}

.invite__day small {
  display: block;
  background: #b84a2e;
  font-size: 11px;
  font-weight: 600;
  line-height: 18px;
  color: var(--text);
}

.invite dl {
  margin: 0;
}

.invite dl > div {
  display: grid;
  grid-template-columns: 82px minmax(0, 1fr);
  gap: 8px;
  padding: 9px 0;
  border-top: 1px solid theme('colors.landing-border');
}

.invite dt,
.invite__open {
  color: theme('colors.on-dark.secondary');
}

.invite dd > span {
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.invite__yes {
  --icon-size: 15px;

  display: inline-flex;
  gap: 5px;
  align-items: center;
  color: theme('colors.ok.DEFAULT');
}

@media (max-width: 1279px) {
  .versions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .versions {
    grid-template-columns: minmax(0, 1fr);
  }

  .versions__box {
    height: auto;
    min-height: 200px;
  }

  .versions__box--watch {
    min-height: 360px;
  }

  .versions__box--html {
    height: 440px;
  }
}
</style>
