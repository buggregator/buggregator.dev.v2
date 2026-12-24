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
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.in-code h3 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.in-code__card + h3 {
  margin-top: 26px;
}

.in-code__card {
  padding: 16px;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
  background: #1f2937;
}

.in-code__tags {
  --icon-size: 14px;

  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.in-code__tags > span {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  padding: 2px 7px;
  border: 1px solid theme('colors.landing-border-hover');
  border-radius: 4px;
  font-family: "JetBrains Mono", monospace;
  font-size: 12px;
  font-weight: 500;
  line-height: 18px;
  color: theme('colors.code.text');
}

.in-code__bubble {
  display: flex;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  background: #374151;
  font-size: 14.5px;
  line-height: 1.45;
}

.in-code__bubble b {
  font-weight: 600;
}

.in-code__to {
  font-size: 13px;
  color: #c3cad5;
}

.in-code__avatar {
  display: grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #667085;
  font-size: 17px;
  font-weight: 600;
}

@media (max-width: 899px) {
  .in-code {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
