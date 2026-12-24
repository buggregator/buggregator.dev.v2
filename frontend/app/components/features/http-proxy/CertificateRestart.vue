<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import CodeBox from '~/components/features/http-proxy/CodeBox.vue'
import CodeWords from '~/components/ui/CodeWords.vue'
import { CERTIFICATES, type CertStore } from '~/data/proxy-demo'

// `buggregator proxy trust` and what a restart does to the certificate.
const TRUST = `$ buggregator proxy trust
Saved buggregator-proxy-ca.crt
SHA-256 68d56f3ab7de15b1766ed6e19082e30bc3f83492…
Valid until 2036-12-21

# Trust the certificate in one application:
  curl:             curl --cacert "buggregator-proxy-ca.crt" ...
  Node.js:          export NODE_EXTRA_CA_CERTS="…"
  Python requests:  export REQUESTS_CA_BUNDLE="…"
  PHP:              curl.cainfo and openssl.cafile in php.ini
  Go (Linux), Ruby: export SSL_CERT_FILE="…"`

const STORES: Array<{ value: CertStore, label: string }> = [{ value: 'disk', label: 'Kept on disk' }, { value: 'memory', label: 'PROXY_CA_DIR=memory' }]
const store = ref<CertStore>('disk')
const starts = ref(1)
watch(store, () => { starts.value = 1 })

const certificates = computed(() => CERTIFICATES[store.value])
const isLast = computed(() => starts.value === certificates.value.length)
const rows = computed(() => certificates.value.slice(0, starts.value).map(print => ({ print, isTrusted: print === certificates.value[0] })))
const story = computed(() => {
  if (store.value === 'disk') return starts.value > 1 ? 'The same certificate after every start. Your app does not notice the restart.' : 'You trust the certificate once. Now restart Buggregator.'
  return starts.value > 1 ? 'A new certificate on every start. curl says: unable to get local issuer certificate. You have to trust it again.' : 'You trust the certificate. Now restart Buggregator.'
})

function restart() {
  if (!isLast.value) starts.value++
}
</script>

<template>
  <div class="cert">
    <CodeBox :code="TRUST" lang="sh" />
    <div class="cert__starts">
      <div class="cert__controls">
        <SegmentedButtons v-model="store" :options="STORES" label="Where the certificate is kept" />
        <button type="button" class="cert__restart" :aria-disabled="isLast" @click="restart">{{ isLast ? 'Three starts, that is enough' : 'Restart Buggregator' }}</button>
      </div>
      <ol aria-live="polite">
        <li v-for="(row, i) in rows" :key="i">
          <span>Start {{ i + 1 }}</span>
          <code>{{ row.print }}…</code>
          <b :class="{ 'cert__refused': !row.isTrusted }"><FeatureIcon :name="row.isTrusted ? 'check' : 'alert'" />{{ row.isTrusted ? 'trusted' : 'refused' }}</b>
        </li>
      </ol>
      <p class="cert__story" aria-live="polite">{{ story }}</p>
    </div>
  </div>
  <p class="cert__note"><CodeWords text="The command changes nothing on your machine: it saves the file and prints what to do. The private key stays in the `proxy-ca` folder of the server. Do not commit it." /></p>
</template>

<style scoped>
.cert {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: 28px;
}

.cert__starts {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 20px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 14px;
  background: theme('colors.landing-base');
}

.cert__controls {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.cert__restart {
  min-height: 44px;
  padding: 0 20px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  transition: background-color 150ms ease;
}

.cert__restart:hover {
  background: theme('colors.landing-elevated');
}

.cert__restart[aria-disabled="true"] {
  background: none;
  color: theme('colors.on-dark.secondary');
  cursor: default;
}

.cert__restart:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.cert ol {
  display: grid;
  gap: 8px;
  align-content: start;
  min-height: 186px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cert li {
  display: grid;
  grid-template-columns: 86px minmax(0, 1fr) auto;
  gap: 14px;
  align-items: center;
  min-height: 56px;
  padding: 6px 14px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 10px;
  background: theme('colors.landing-deepest');
  font-size: 14px;
}

.cert li > span:first-child {
  color: theme('colors.on-dark.secondary');
}

.cert li code {
  overflow-wrap: anywhere;
  font-family: "JetBrains Mono", monospace;
  font-size: 13px;
  font-weight: 500;
  color: theme('colors.code.text');
}

.cert li b {
  --icon-size: 20px;

  display: flex;
  gap: 6px;
  align-items: center;
  color: theme('colors.ok.DEFAULT');
}

.cert li .cert__refused {
  color: theme('colors.err.DEFAULT');
}

.cert__story {
  min-height: 48px;
  margin-top: 16px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.cert__note {
  max-width: 56em;
  margin-top: 18px;
  font-size: 14px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

@media (max-width: 999px) {
  .cert {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .cert__starts {
    padding: 14px;
  }

  .cert__restart {
    flex: 1;
    padding: 0 14px;
  }

  .cert li {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 2px 10px;
    padding: 8px 12px;
  }

  .cert li code {
    grid-row: 2;
    grid-column: 1 / -1;
  }

  .cert__story {
    min-height: 96px;
  }
}
</style>
