---
slug: test-emails-in-e2e-tests
title: How to test confirmation emails in Laravel Dusk and Playwright
description: Capture a test email, follow its confirmation link and verify the account in browser tests.
checked:
  date: 2026-12-11
  version: 2.21.0
feature_page: /features/email-testing
related:
  - wait-for-email-in-e2e-tests
  - grab-otp-code-from-test-email
  - github-actions-email-tests
---

A registration test fills in the form and reaches “check your inbox”. The next step is the one a user takes: open the confirmation link and check that the account is verified. How do you do that without sending the test email to a real mailbox?

## Why a fake is not the whole browser test

Laravel's `Mail::fake()` is useful for an isolated assertion that your app asked to send a mailable. A browser test that follows the actual link exercises a different path: the running app renders and sends the message, and the test opens the link it received. Depending on the setup, the application and the test run in separate processes, so an in-process fake may not be shared with the request handling the registration.

The technique works with any mail receiver that exposes captured messages: route the app's test SMTP traffic to it, wait for the particular message, extract the confirmation link and follow it. Give each run its own recipient and bound the wait; a fixed sleep can finish too early or waste time.

## Prepare an isolated inbox

I use Buggregator for this; I build it. The examples below were run on 11 December 2026 with the released `ghcr.io/buggregator/server:2.21.0` image. They use a disposable receiver and test accounts; only messages explicitly sent to that receiver are captured.

The complete runnable examples, including the two small applications, helper files, container setup and commands, are available here: [Download the example bundle](/downloads/buggregator-smtp-e2e-examples.zip). The code below is the central test from that bundle, not a complete application by itself. After extracting the archive, run `./run-all.sh`; Docker, curl and Python 3 are required. The script downloads dependencies and runs three clean passes of each suite and a read-only MCP session. See its README for port overrides and versions.

The Playwright example uses `@playwright/test` 1.57.0 and a small Node application; the Dusk example uses Laravel 13.46.0, Dusk 8.9.0 and PHP 8.4.28 with SQLite. The test applications are demonstrations, not a claim about your application's built-in registration flow.

Point the app's SMTP host at the receiver. In the Docker examples, both apps use `buggregator:1025`; the HTTP API is at `http://buggregator:8000`. Those names work on their shared Docker network. A browser on a different host needs an app URL it can actually reach; configure the URL used to build links accordingly.

If you see `Connection could not be established with host mailhog`, check where the app runs. Laravel 13 prints it as `Connection could not be established with host "mailhog:1025": stream_socket_client(): php_network_getaddresses: getaddrinfo for mailhog failed: Name does not resolve`. Inside Compose, use the mail server's service name; outside the Compose network, that name does not resolve, so use `127.0.0.1` and the published SMTP port when connecting from the host.

Each suite uses its own project (`e2e` or `e2e-dusk`) as the SMTP username, and passes that project to the API. Do not treat that project name as an access-control boundary.

## Take a cursor before the registration

Call `GET /api/smtp/cursor` before the browser submits the form. Pass the returned value as `since`, with the unique test recipient and project, to `GET /api/smtp/messages/wait`. The wait endpoint also searches already stored mail, so the cursor matters: without it an earlier message can satisfy a later test.

The helper uses a 10-second wait. An HTTP 408 means no matching mail arrived before that timeout. The server defaults to 30 seconds and caps a single wait at 60 seconds; configure your HTTP client timeout above the server wait. The examples use 65 seconds for the client.

### A code instead of a link

For a password reset email with a six-digit code, call `/codes` with the pattern `\b\d{6}\b`. The default matches numbers of four to eight digits, so it can also match a year in the footer. See [how to grab an OTP code from a test email](/tips/grab-otp-code-from-test-email).

## Playwright: follow the link

The complete bundle contains `tests/buggregator.js`, `app.js`, the Playwright configuration and setup. In this excerpt, `cursor`, `waitForMail`, `links` and `codes` are imported from that helper. The test checks the email subject and code, asserts that the selected confirmation link exists and points to the demo app's origin, and checks the account before and after visiting it.

```js title="playwright/tests/signup.spec.js"
import { test, expect } from '@playwright/test';
import { cursor, waitForMail, links, codes } from './buggregator.js';

const APP_ORIGIN = 'http://127.0.0.1:3100';

// The confirmation link: it must exist and point at the app, nowhere else.
async function confirmLink(request, uuid) {
  const link = (await links(request, uuid)).find((l) => l.url.includes('/verify?token='));
  expect(link, 'confirmation link in the mail').toBeDefined();
  expect(new URL(link.url).origin).toBe(APP_ORIGIN);
  return link.url;
}

async function expectAccount(page, email, status) {
  await page.goto(`/account?email=${encodeURIComponent(email)}`);
  await expect(page.getByTestId('status')).toHaveText(status);
}

const uniqueEmail = () => `user-${Date.now()}-${test.info().workerIndex}-${test.info().repeatEachIndex}@example.test`;

async function signUp(page, email) {
  await page.goto('/');
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByText('Check your inbox.')).toBeVisible();
}

test('sign-up mail: link and code', async ({ page, request }) => {
  const email = uniqueEmail();
  const since = await cursor(request); // only mail sent after this point counts

  await signUp(page, email);

  const mail = await waitForMail(request, { to: email, since });
  expect(mail.payload.subject).toBe('Confirm your email');

  const [code] = await codes(request, mail.uuid);
  expect(code).toMatch(/^\d{6}$/);

  await expectAccount(page, email, 'unverified');
  await page.goto(await confirmLink(request, mail.uuid));
  await expect(page.getByRole('heading')).toHaveText(`Email confirmed: ${email}`);
  await expectAccount(page, email, 'verified');
});
```

The demo app stores its account state in memory, so this example demonstrates the flow, not a database persistence test. `APP_ORIGIN` must match the URL the test browser uses.

## Laravel Dusk: check the stored user

The Dusk bundle contains `tests/Browser/Buggregator.php`, the sample routes, database setup and its browser configuration. Its sample app creates a real SQLite `User`, and the confirmation route marks that user's email verified. The test checks `hasVerifiedEmail()` before and after the link is opened.

```php title="dusk/overlay/tests/Browser/SignupMailTest.php"
<?php

namespace Tests\Browser;

use App\Models\User;
use Laravel\Dusk\Browser;
use RuntimeException;
use Tests\DuskTestCase;

class SignupMailTest extends DuskTestCase
{
    private Buggregator $mail;

    protected function setUp(): void
    {
        parent::setUp();
        $this->mail = new Buggregator();
    }

    protected function tearDown(): void
    {
        $this->mail->clear();
        parent::tearDown();
    }

    public function test_signup_mail_link_and_code(): void
    {
        $email = 'user-'.uniqid().'@example.test';
        $since = $this->mail->cursor(); // only mail sent after this point counts

        $this->browse(function (Browser $browser) use ($email, $since) {
            $browser->visit('/register')
                ->type('@email', $email)
                ->click('@submit')
                ->waitForText('Check your inbox.'); // the form posts: wait for the next page

            $mail = $this->mail->waitForMail($email, $since);
            $this->assertSame('Confirm your email', $mail['payload']['subject']);

            $this->assertMatchesRegularExpression('/^\d{6}$/', $this->mail->codes($mail['uuid'])[0]);

            $this->assertFalse(User::where('email', $email)->firstOrFail()->hasVerifiedEmail());

            // The confirmation link must exist and point at the app, nowhere else.
            $link = collect($this->mail->links($mail['uuid']))
                ->first(fn ($l) => str_contains($l['url'], '/verify/'));
            $this->assertNotNull($link, 'confirmation link in the mail');
            $this->assertStringStartsWith(config('app.url').'/verify/', $link['url']);

            $browser->visit($link['url'])
                ->assertSeeIn('h1', "Email confirmed: $email");

            // The verified state is stored on the account.
            $this->assertTrue(User::where('email', $email)->firstOrFail()->hasVerifiedEmail());
        });
    }

    public function test_no_mail_times_out(): void
    {
        $since = $this->mail->cursor();
        $started = microtime(true);

        try {
            $this->mail->waitForMail('nobody@example.test', $since, '2s');
            $this->fail('expected a timeout');
        } catch (RuntimeException $e) {
            $this->assertSame('no mail to nobody@example.test within 2s', $e->getMessage());
        }
        $this->assertGreaterThanOrEqual(2.0, microtime(true) - $started);
    }
}
```

The route and confirmation link belong to this small test app. Adapt the selectors, subject, URL path and expected origin to your app rather than assuming your registration implementation uses these exact values.

## What happened in the runs?

The developer ran these examples five times from clean state: a fresh receiver for each run and a fresh SQLite database for Dusk. Each Playwright run reported `7 passed`; each Dusk run reported `Tests: 2 passed (10 assertions)`. The Playwright suite includes a message sent before the cursor and four concurrent registrations. These are results for this sample, not a claim that every test environment behaves identically.

## Keep parallel runs from deleting each other's mail

The bulk delete endpoint clears SMTP messages for a whole project, or across projects when no project is supplied. Do not run an unscoped delete on a shared receiver. The Playwright suite clears its isolated project once before the run and uses unique recipients for workers. The Dusk suite clears its isolated project after each sequential test. Deleting one shared project after every parallel test could remove another worker's message; that warning follows from the endpoint's scope and was not itself run as a race test.

## Let an agent inspect a captured test message

With MCP enabled and `MCP_READ_ONLY=true`, a real test session called `events_list` with `type: smtp`, `project: e2e`, and `limit: 2`, then `event_get` for one returned UUID. The result contained the test subject `Confirm your email`, the test recipient, a six-digit code and the confirmation URL. In that configuration `event_delete` was unavailable. `events_list` does not filter by recipient: identify a message within your isolated project before reading it. This session inspected a captured message; it did not run the browser test or fix the app.

## What this does not prove

A captured message and a successful link exercise the route you configured for the test. They do not prove delivery through a real provider, inbox placement, spam filtering or rendering in a particular email client. Use separate checks for those. Test-only mailboxes, accounts and tokens should contain no real user data.

Try the sample with an isolated receiver, then adapt the address, link path and assertion to your own confirmation flow.
