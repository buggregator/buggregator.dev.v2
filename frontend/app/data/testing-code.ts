import type { CodeLang } from '~/shared/lib/code/code-pieces'

// The code samples of /features/testing-api. All were run against server
// 2.23.0 (#12110, #12156); `output` is what each printed, ids shortened.
export const CLIENT_TAG = 'v2.23.0'

export type LanguageSample = { id: string, label: string, lang: CodeLang, code: string, output: string }

export const LANGUAGE_SAMPLES: LanguageSample[] = [
  {
    id: 'playwright',
    label: 'Playwright',
    lang: 'js',
    code: `import { test, expect } from '@playwright/test';
import { Buggregator } from './buggregator/index.js';

const bg = new Buggregator();

test('pay for an order', async ({ page }) => {
  const since = await bg.cursor();
  await page.goto('/checkout');
  await page.getByRole('button', { name: 'Pay' }).click();

  const sms = await bg.waitForSms({ to: '+15550002222', since });
  const [code] = await bg.extractCodes(sms);
  await page.getByLabel('Code').fill(code);
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByText('Thank you')).toBeVisible();

  await bg.waitForEvent({ type: 'http-dump', q: 'order.paid', since });
  await bg.expectNoErrors({ since, settle: 500 });
});`,
    output: `  ✘  pay.spec.ts:6:1 › pay for an order (1.6s)

    BuggregatorError: Buggregator: the app reported 1 error(s):
      [sentry] ReceiptFailed: No tax rate for country “NO” (c29a0e78…)`,
  },
  {
    id: 'phpunit',
    label: 'PHPUnit',
    lang: 'php',
    code: `use Buggregator\\Testing\\InteractsWithBuggregator;

final class PayTest extends TestCase
{
    use InteractsWithBuggregator;

    public function testPay(): void
    {
        $since = $this->buggregator()->cursor();

        $this->post('/pay');

        $sms = $this->buggregator()->waitForSms(to: '+15550002222', since: $since);
        [$code] = $this->buggregator()->extractCodes($sms);
        $this->post('/confirm', ['code' => $code]);

        $this->buggregator()->waitForEvent(type: 'http-dump', q: 'order.paid', since: $since);
        $this->assertNoBuggregatorErrors($since, settle: 0.5);
    }
}`,
    output: `There was 1 failure:

1) PayTest::testPay
The app reported 1 error(s) to Buggregator:
  [sentry] ReceiptFailed: No tax rate for country “NO” (9a6c6860…)`,
  },
  {
    id: 'go',
    label: 'Go',
    lang: 'go',
    code: `import "github.com/buggregator/server/v2/testing/bgtest"

func TestPay(t *testing.T) {
	bg := bgtest.New(t) // takes the cursor
	bg.FailOnErrors(bgtest.Errors{Settle: 500 * time.Millisecond})

	pay() // your code

	sms := bg.WaitForSMS(bgtest.SMS{To: "+15550002222"})
	confirm(bg.Codes(sms)[0])

	bg.WaitForEvent(bgtest.Query{Type: "http-dump", Q: "order.paid"})
}`,
    output: `--- FAIL: TestPay (1.25s)
    pay_test.go:18: buggregator: the app reported 1 error(s):
          [sentry] ReceiptFailed: No tax rate for country “NO” (03c49bd7…)`,
  },
  {
    id: 'curl',
    label: 'curl',
    lang: 'sh',
    code: `CURSOR=$(curl -s http://127.0.0.1:8000/api/events/cursor | jq -r .cursor)

# … your app does its work …

curl -s -G http://127.0.0.1:8000/api/events/wait \\
  --data-urlencode "since=$CURSOR" \\
  -d type=http-dump -d q=order.paid

sleep 1  # an error may arrive late

curl --fail-with-body -G http://127.0.0.1:8000/api/assert/no-errors \\
  --data-urlencode "since=$CURSOR" -d fail_status=417`,
    output: `{"error_count":1,"ok":false,"violations":[{"source":"sentry",
"uuid":"34706d6b-…","type":"sentry","project":"default", …,
"message":"ReceiptFailed: No tax rate for country “NO”"}]}
curl: (22) The requested URL returned error: 417`,
  },
]

export const TEST_ENVIRONMENT = `# the test environment of your app
SMS_API_URL=http://127.0.0.1:8000/sms/twilio
WEBHOOK_URL=http://127.0.0.1:8000/webhooks/orders
MAILER_DSN=smtp://127.0.0.1:1025
SENTRY_DSN=http://sentry@127.0.0.1:8000/1`

// The clients live in the server's repository, not in a package registry.
const RAW = `https://raw.githubusercontent.com/buggregator/server/${CLIENT_TAG}/sdk/js`
const VERSION = CLIENT_TAG.slice(1)

export const CLIENT_DOWNLOADS = [
  {
    id: 'ts',
    label: 'TypeScript',
    code: `mkdir -p tests/buggregator
curl -fsSL -o tests/buggregator/index.js \\
  ${RAW}/index.js
curl -fsSL -o tests/buggregator/index.d.ts \\
  ${RAW}/index.d.ts`,
  },
  {
    id: 'php',
    label: 'PHP',
    code: `mkdir -p tests/Buggregator
curl -fsSL https://github.com/buggregator/server/archive/refs/tags/${CLIENT_TAG}.tar.gz \\
  | tar -xz --strip-components=4 -C tests/Buggregator server-${VERSION}/sdk/php/src

# add to composer.json:
#   "autoload-dev": { "psr-4": { "Buggregator\\\\Testing\\\\": "tests/Buggregator/" } }
composer dump-autoload`,
  },
  { id: 'go', label: 'Go', code: 'go get github.com/buggregator/server/v2/testing/bgtest' },
]
