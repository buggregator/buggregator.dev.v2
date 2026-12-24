<script setup lang="ts">
import SegmentedButtons from '~/components/ui/SegmentedButtons.vue'
import CodeTabs, { type CodeTab } from '~/components/features/page/CodeTabs.vue'

// Two settings catch the mail; two calls bring it back into a test. The mail
// API, the TypeScript client and Python were run against server 2.23.0; the
// framework settings are those of the documentation (#12113).
const SEND: CodeTab[] = [
  {
    id: 'laravel',
    label: 'Laravel',
    lang: 'env',
    code: `# .env
MAIL_MAILER=smtp
MAIL_HOST=127.0.0.1
MAIL_PORT=1025`,
  },
  {
    id: 'symfony',
    label: 'Symfony',
    lang: 'env',
    code: `# .env.local
MAILER_DSN=smtp://127.0.0.1:1025`,
  },
  {
    id: 'node',
    label: 'Node.js',
    lang: 'js',
    code: `const transporter = nodemailer.createTransport({
  host: '127.0.0.1',
  port: 1025,
  secure: false,
})`,
  },
  {
    id: 'python',
    label: 'Python',
    lang: 'python',
    code: `with smtplib.SMTP('127.0.0.1', 1025) as smtp:
    refused = smtp.send_message(message)

# people the server refused: {address: (code, text)}
if refused:
    queue_again(message, to=list(refused))`,
  },
  {
    id: 'rails',
    label: 'Rails',
    lang: 'ruby',
    code: `# config/environments/development.rb
config.action_mailer.smtp_settings = {
  address: '127.0.0.1',
  port: 1025
}`,
  },
  {
    id: 'wordpress',
    label: 'WordPress',
    lang: 'php',
    code: `// wp-content/mu-plugins/buggregator-smtp.php
add_action('phpmailer_init', function ($mail) {
    $mail->isSMTP();
    $mail->Host = '127.0.0.1';
    $mail->Port = 1025;
});`,
  },
]

type Taken = 'code' | 'link'
const take = ref<Taken>('code')
const TAKE_OPTIONS: Array<{ value: Taken, label: string }> = [{ value: 'code', label: 'The code' }, { value: 'link', label: 'The link' }]

// The last lines of each sample, and what they return.
const TAKEN = {
  code: {
    playwright: `const [code] = await bg.extractCodes(mail)
await page.getByLabel('Code').fill(code)`,
    phpunit: '[$code] = $this->buggregator()->extractCodes($mail);',
    curl: 'curl -s http://127.0.0.1:8000/api/smtp/message/$UUID/codes',
    result: '482913',
  },
  link: {
    playwright: `const [link] = await bg.extractLinks(mail)
await page.goto(link.url)`,
    phpunit: '[$link] = $this->buggregator()->extractLinks($mail);',
    curl: 'curl -s http://127.0.0.1:8000/api/smtp/message/$UUID/links',
    result: 'http://northwind.example/reset?token=8f1c2e',
  },
}
const taken = computed(() => TAKEN[take.value])

const read = computed<CodeTab[]>(() => [
  {
    id: 'playwright',
    label: 'Playwright',
    lang: 'js',
    code: `const since = await bg.cursor()
await page.getByRole('button', { name: 'Forgot password' }).click()

const mail = await bg.waitForEmail({ to: 'anna@example.com', since })
${taken.value.playwright}`,
  },
  {
    id: 'phpunit',
    label: 'PHPUnit',
    lang: 'php',
    code: `$since = $this->buggregator()->cursor();
$this->post('/forgot-password', ['email' => 'anna@example.com']);

$mail = $this->buggregator()->waitForEmail(to: 'anna@example.com', since: $since);
${taken.value.phpunit}`,
  },
  {
    id: 'curl',
    label: 'curl',
    lang: 'sh',
    code: `SINCE=$(curl -s http://127.0.0.1:8000/api/smtp/cursor | jq -r .cursor)

# …your test clicks «Forgot password»…

UUID=$(curl -s -G http://127.0.0.1:8000/api/smtp/messages/wait \\
  --data-urlencode "since=$SINCE" -d to=anna@example.com | jq -r .uuid)

${taken.value.curl}`,
  },
])
</script>

<template>
  <div class="email-code">
    <div>
      <div class="email-code__top"><h3>Your app sends</h3></div>
      <CodeTabs :tabs="SEND" label="Your app" />
      <p class="email-code__note">
        Any other app: host 127.0.0.1, port 1025, no TLS. A user name is optional; it picks the project the mail lands in.
      </p>
    </div>
    <div>
      <div class="email-code__top">
        <h3>Your test reads</h3>
        <SegmentedButtons v-model="take" :options="TAKE_OPTIONS" label="What the test takes" />
      </div>
      <CodeTabs :tabs="read" label="Your test" />
      <div class="email-code__taken">
        <div class="email-code__mail">
          <b>Set a new password</b>Type this code on the page:
          <span class="email-code__digits" :class="{ 'email-code__picked': take === 'code' }">482913</span>
          <span class="email-code__button" :class="{ 'email-code__picked': take === 'link' }">Set a new password</span>
        </div>
        <div class="email-code__result" aria-live="polite">
          <span>{{ take === 'code' ? 'The test gets the code' : 'The test gets the link' }}</span>
          <code>{{ taken.result }}</code>
        </div>
      </div>
      <p class="email-code__note">
        A whole example:
        <NuxtLink to="/cases/test-emails-in-e2e-tests">emails in e2e tests with Laravel Dusk and Playwright</NuxtLink>
      </p>
    </div>
  </div>
</template>

<style scoped>
.email-code {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 36px;
}

.email-code__top {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  min-height: 38px;
  margin-bottom: 14px;
}

.email-code h3 {
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
}

.email-code__note {
  margin-top: 14px;
  font-size: 15px;
  line-height: 1.6;
  color: theme('colors.on-dark.secondary');
}

.email-code__note a {
  border-radius: 4px;
  color: theme('colors.accent.DEFAULT');
  text-decoration: underline;
  text-underline-offset: 3px;
}

.email-code__note a:hover {
  color: theme('colors.accent.hover');
}

.email-code__note a:focus-visible {
  outline: 2px solid theme('colors.accent.DEFAULT');
  outline-offset: 2px;
}

.email-code__taken {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin-top: 16px;
  overflow: hidden;
  border: 1px solid theme('colors.landing-border');
  border-radius: 12px;
}

.email-code__taken > div {
  min-width: 0;
  padding: 18px 20px;
}

.email-code__mail {
  background: #fff;
  font-family: Helvetica, Arial, sans-serif;
  font-size: 14px;
  line-height: 1.45;
  color: #22302b;
}

.email-code__mail b {
  display: block;
  margin-bottom: 8px;
  font-family: Georgia, serif;
  font-size: 19px;
  color: #1f3d36;
}

.email-code__digits {
  display: block;
  margin: 8px 0;
  padding: 10px;
  border-radius: 6px;
  background: #f5f0e6;
  font-family: Menlo, Consolas, monospace;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 5px;
  text-align: center;
  color: #1f3d36;
}

.email-code__button {
  display: inline-block;
  padding: 10px 15px;
  border-radius: 5px;
  background: #1f3d36;
  font-weight: 700;
  color: #fff;
}

.email-code__picked {
  outline: 3px solid theme('colors.accent.strong');
  outline-offset: 2px;
}

.email-code__result {
  display: grid;
  align-content: center;
  background: theme('colors.landing-surface');
}

.email-code__result span {
  font-size: 13.5px;
  color: theme('colors.on-dark.secondary');
}

.email-code__result code {
  margin-top: 6px;
  font-family: "JetBrains Mono", monospace;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5;
  color: theme('colors.ok.DEFAULT');
  overflow-wrap: anywhere;
}

@media (max-width: 899px) {
  .email-code {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 767px) {
  .email-code__taken {
    grid-template-columns: minmax(0, 1fr);
  }

  .email-code__result {
    min-height: 100px;
  }
}
</style>
