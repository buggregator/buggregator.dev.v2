<script setup lang="ts">
import FeatureIcon from '~/components/ui/FeatureIcon.vue'
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'
import { SMS_SENDER } from '~/data/sms-demo'

// What the app sends next to what Buggregator shows, and a test that reads
// the code. All samples were run against server 2.23.0 (#12089).
const SEND: CodeTab[] = [
  {
    id: 'twilio',
    label: 'Twilio API',
    lang: 'sh',
    hit: '/2010-04-01/',
    code: `# The request Twilio takes, sent to Buggregator
$ curl http://127.0.0.1:8000/2010-04-01/Accounts/AC123/Messages.json \\
  --data-urlencode 'From=Northwind' \\
  --data-urlencode 'To=+15550142207' \\
  --data-urlencode 'Body=482913 is your Northwind code.'

# 201, sid SM…, status queued, num_segments 1`,
  },
  {
    id: 'laravel',
    label: 'Laravel',
    lang: 'php',
    hit: '/sms/twilio',
    code: `use Illuminate\\Support\\Facades\\Http;
use Illuminate\\Support\\Str;

Http::post('http://127.0.0.1:8000/sms/twilio', [
    'MessageSid' => (string) Str::uuid(),
    'From' => 'Northwind',
    'To'   => $user->phone,
    'Body' => "{$code} is your Northwind code.",
]);`,
  },
  {
    id: 'other',
    label: 'Other providers',
    lang: 'sh',
    hit: '127.0.0.1:8000/sms',
    code: `# Any provider: send its own payload, the provider is recognised
$ curl http://127.0.0.1:8000/sms \\
  -H 'Content-Type: application/json' \\
  -d '{"api_key":"k","api_secret":"s","from":"Northwind",
       "to":"+15550142207","text":"482913 is your code."}'`,
  },
]

const TEST: CodeTab[] = [{
  id: 'test',
  label: 'Test',
  lang: 'sh',
  hit: '/codes',
  code: `# Wait until the SMS is here, then read the code from it
UUID=$(curl -s -G http://127.0.0.1:8000/api/sms/messages/wait \\
  --data-urlencode "to=+15550142207" | jq -r .uuid)

curl -s http://127.0.0.1:8000/api/sms/message/$UUID/codes
# {"data":["482913"], …}`,
}]
</script>

<template>
  <div class="in-code">
    <div>
      <h3>Your app sends</h3>
      <CodeTabs :tabs="SEND" label="Ways to send" />
    </div>
    <div>
      <h3>Buggregator shows</h3>
      <div class="in-code__card">
        <div class="in-code__tags">
          <span>SMS</span><span>twilio</span><span><FeatureIcon name="copy" />482913</span><span>1 part</span>
        </div>
        <div class="in-code__bubble">
          <span class="in-code__avatar" aria-hidden="true">{{ SMS_SENDER[0] }}</span>
          <div><b>{{ SMS_SENDER }}</b> <span class="in-code__to">to +15550142207</span><br>482913 is your Northwind code.</div>
        </div>
      </div>
      <h3>Your test reads the code</h3>
      <CodeTabs :tabs="TEST" label="Test" />
    </div>
  </div>
</template>

<style scoped>
.in-code {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr);
  gap: 40px;
  align-items: start;
}

.in-code h3 {
  margin-bottom: 16px;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.15;
}

.in-code__card + h3 {
  margin-top: 38px;
}

.in-code__card {
  padding: 20px;
  border-radius: 14px;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--line);
}

.in-code__tags {
  --icon-size: 14px;

  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.in-code__tags > span {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  height: 26px;
  padding: 0 10px;
  border-radius: 6px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-2);
  background: var(--surface-2);
  box-shadow: inset 0 0 0 1px var(--line);
}

.in-code__bubble {
  display: flex;
  gap: 14px;
  margin-top: 16px;
  padding: 16px 18px;
  border-radius: 6px 18px 18px 18px;
  background: var(--surface-2);
  font-size: 18px;
  line-height: 1.45;
}

.in-code__to {
  font-size: 14.5px;
  color: var(--text-2);
}

/* The back of the beetle. */
.in-code__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 42px;
  height: 44px;
  border-radius: 5px 5px 18px 18px;
  font-weight: 700;
  color: var(--on-action);
  background: var(--action);
}

@media (max-width: 899px) {
  .in-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
