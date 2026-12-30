# Blocks of a feature page

A new page (`app/pages/features/<slug>.vue`) is made of these blocks and of its own parts in
`app/components/features/<slug>/`. Patterns to copy the order from: `pages/features/sms.vue` and `metrics.vue`.
A block lacks something? Add an optional prop and its line here, do not copy the block.

Import the blocks by path (`~/components/features/page/<Block>.vue`). Every page starts with:

```ts
definePageMeta({ layout: 'landing' })
defineI18nRoute(false) // English only
useFeatureHead('sms', { title: '… — Buggregator', description: '…' })
```

`feature` everywhere is a key of `FEATURE_PAGES` (`app/data/features.ts`): it gives the label, the path and the icon.

## FeaturePage

The root of a page: `<FeaturePage page="sms">` with the hero and the sections as its direct children. It draws the ground and, behind the first screen, the picture of the page, by one line in `app/data/page-pictures.ts` (files `public/brand/pages/<page>.svg` and `<page>-phone.svg`). `tone` there puts the first screen on blue or on a light ground: the root of the demo box in it gets `data-theme="dark"`, as in `OtelHero.vue`, or it takes the colours of the ground. A hero has no ground of its own; its width is `var(--page-width)` with 32 px at the sides (16 on a phone).

## Colours and parts of the brand book

Only role names (`app/assets/css/brand-tokens.css`): `--surface`, `--line`, `--text-2`, `--link`, `--action`, `--ok`, `--err`, `--warn`, `--accent` (orange: the one thing to look at). The app and its shots stay dark.
In `site-parts.css`: `.site-button`, `.site-tag`, `.marked` (the line of a chosen thing), `.site-link` (`ui/SiteLink.vue`), `.site-limits`. A block that needs more of the book (`.cmd`, `.tag`, `.chips`, `.frame`) puts the class `b` on its own root, never on the page: its names are short (`.note`, `.code`, `.hit`, `.kind`, `.steps`) and would catch the demos.

## useFeatureHead(feature, { title, description, fonts? })

Title, description, social cards, font preload, schema.org article and breadcrumbs. Do not call `useSeoMeta` next to it.
`fonts`: more files of `public/fonts` to load early, for a hero with JetBrains Mono in it.

## FeatureIntro

The words of the hero: icon and name, `h1`, the page's line, text and two buttons, the same on every page: «Get started» (to `#setup`), then «Watch the guide» (to `#video`) when the page has its video, else «See it in the app» (to `#screen`).
So every page has `id="screen"` on the block with its real screens. Buttons of the demo in the hero have a border and no blue fill: the only filled one is «Get started». The exception is a button drawn as in the app, Continue on the Xdebug page.

| Prop | Type | |
|---|---|---|
| `feature` | `FeatureId` | required |
| `title` | `string` | required; the only `h1` of the page |
| `text` | `string` | required; the paragraph, plain text |
| `layout` | `'stack' \| 'row'` | `row`: one wide block over the demo; the buttons are under the text in both |

```vue
<FeatureIntro feature="sms" title="See the SMS as your customer will" text="…" layout="row" />
```

The line under the `h1` says what Buggregator is; it comes from `app/data/feature-lines.ts`, one per page. The text goes on from it and does not say it again.
It draws no width: the page's own hero component does. The space above is the same everywhere: `padding: var(--feature-hero-top) 0 …`, one value for a phone and one for a desktop in `landing.css`.
`--intro-title-gap` on the hero: the space between title and text (20px by default).

## FeatureSection

| Prop | Type | |
|---|---|---|
| `title` | `string` | required, `h2` |
| `eyebrow` | `string` | a short line above the heading |
| `lead` | `string` | text under the title; the slot `lead` takes one with `<code>` in it |
| `tone` | `'blue'` | the block with the real screens, one on a page. The other grounds alternate by themselves, by the place among the children of the page |
| `drawing` | `'connect' \| 'found'` | a drawing of the book next to the heading |
| `split` | `boolean` | heading on the left, content on the right; the slot `aside` stands under the heading, `below` takes the whole width under both; other widths: `--split-columns` |

A longer title: set `--title-width` on it (15em by default). `--section-ground`: the colour of the ground, for a part that needs a rim of it.
The alternation needs the page flat: one root, the hero first, then the sections as its direct children.

```vue
<FeatureSection title="The chart fits the metric" lead="…"><MetricKinds /></FeatureSection>
```

## AppShot

A real screen in a window frame; under 640 px the phone gets its own shot. Files are in `public/features/`.

| Prop | Type | |
|---|---|---|
| `wide`, `phone` | `{ src, width, height }` | required; the size of the file in px, or the page jumps while it loads |
| `alt` | `string` | required; what the screen shows |
| `address` | `string` | required; the address line, for example `127.0.0.1:8000/sms` |

```vue
<AppShot
  :wide="{ src: '/features/sms-feed.webp', width: 1500, height: 823 }"
  :phone="{ src: '/features/sms-feed-390.webp', width: 780, height: 1560 }"
  alt="The SMS feed of Buggregator: seven messages" address="127.0.0.1:8000/sms"
/>
```

## FeatureVideoBlock

The page's video from `app/data/feature-videos.ts`; without one, the slot (a shot) or nothing. Under the video stand the links to tips with a long video (`VIDEO_TIPS`); a page without a guide puts `VideoTipLinks` itself.

```vue
<FeatureVideoBlock feature="sms"><AppShot … /></FeatureVideoBlock>
```

## CodeTabs

A code box with a copy button; several samples are tabs with arrow keys. All samples are in the server HTML.

| Prop | Type | |
|---|---|---|
| `tabs` | `CodeTab[]` | required; `{ id, label, code?, lang?, hit? }`, `lang` is `sh` by default; `hit`: a few words of the one line to light up |
| `label` | `string` | required; accessible name of the tab list |
| `ctaLocation` | `string` | only for install commands: counts the copy |
| `isWrapped` | `boolean` | long lines break instead of scrolling |
| `@pick` | `id` | the tab now shown, for a page with something beside it |

`lang`: `sh`, `env`, `yaml`, `rule` (a proxy rule: YAML with coloured keys), `config` (YAML with coloured keys, comments and strings), `php`, `phpFull` (variables and names of functions too), `js`, `json`, `ini`, `python`, `go`, `lua`, `xml`, `text` (words, one colour). A tab without `code` takes the slot named by its `id`.
In `sh`, a leading `$ ` is drawn as a prompt and is not copied.

```vue
<CodeTabs label="Framework" :tabs="[
  { id: 'laravel', label: 'Laravel', lang: 'env', code: 'MAIL_PORT=1025' },
  { id: 'symfony', label: 'Symfony', lang: 'env', code: 'MAILER_DSN=smtp://127.0.0.1:1025' },
]" />
```

A page may open a tab itself: `codeTabs.value?.open('mail')` on the component's ref.

`CodeSample` (`code`, `lang`, `isWrapped`, `mark`) is the highlighted text alone, without box and button. `mark`: the words to look at, coloured with `--mark-color` and `--mark-bg`.

## FeatureSwitch

On or off, `v-model` of a `boolean`; the slot says what is switched.

```vue
<FeatureSwitch v-model="hasCursor">Pass <code>since</code></FeatureSwitch>
```

## StatusCode

`<StatusCode :status="402" />`: an HTTP status in the colour of its class; size and line height come from the parent.

## FeatureSetupSteps

The `#setup` section: step 1 starts Buggregator (Binary first, then Docker), then your steps, three at most in all.
Four steps only when something is installed before the start (`before`), as the plugin on the JetBrains page.

| Prop | Type | |
|---|---|---|
| `startText` | `string` | required; under «Start Buggregator» |
| `startTitle`, `startTabs` | `string`, `CodeTab[]` | another first step instead of Binary and Docker, for example Compose; a tab `binary` without `code` is the install command |
| `ports` | `number[]` | required; published by the Docker command on 127.0.0.1 |
| `env` | `Record<string, string>` | variables of the Docker command; the Binary tab does not show them: give `binaryEnv` or name them in `startText`. `host.docker.internal` in one adds the `--add-host` line for Linux |
| `binaryEnv` | `Record<string, string>` | variables of the binary's run command; one of its own addresses, for example `PROXY_ADDR`, is replaced |
| `volume`, `binaryArgs` | `string` | a folder of the Docker command (`./data:/data`) and flags of the binary (`-db buggregator.db`), for a page that needs a database file |
| `steps` | `FeatureStep[]` | required; `{ title, text, path?, code? }`, `path` is where to click (`['Settings', 'Plugins']`), `code` is one `CodeTab` or a list (tabs) |
| `before` | `FeatureStep[]` | steps before «Start Buggregator», for example a plugin to install |
| `docs` | `{ href, label }` | required; link under the steps |
| `title`, `lead` | `string` | another heading than «Setup in 60 seconds» and the line under it |

```vue
<FeatureSetupSteps
  start-text="The MCP server is off by default: set MCP_ENABLED=true."
  :ports="[8000, 8001]" :env="{ MCP_ENABLED: 'true' }"
  :steps="[{ title: 'Add it to your assistant', text: '…', code: [{ id: 'a', label: 'A', lang: 'json', code: '{}' }, { id: 'b', label: 'B', code: '$ b' }] }]"
  :docs="{ href: 'https://docs.buggregator.dev/config/mcp.html', label: 'MCP in the documentation' }"
/>
```

## FeatureRelated

«Goes well with»: four other pages. `links`: `{ feature, text }[]`.
Under them a line to the tips, «22 tips for Email testing», on a page named in `FEATURE_TIPS` (`app/data/feature-tips.ts`); the number is that of the filter it opens.

```vue
<FeatureRelated :links="[{ feature: 'email', text: 'Every email your app sends' }, …]" />
```

## RichLine

A line of text with `**bold**` and `` `code` `` in it, drawn as text, never as HTML: `<RichLine :text="line" />`.

## Icons

`<FeatureIcon name="copy" />` (`components/ui/`) draws a shared icon from `app/data/feature-icons.ts`; size: `--icon-size`.
The menu loads that file on every page. An icon only your page has stays in your folder, made with `outlineIcon(...paths)`:
`<FeatureIcon :svg="PHONE_ICONS.bell" />` (`components/features/sms/phone-icons.ts`).

## focusSibling(event, rowSelector)

↑ and ↓ in a list of buttons (`page/row-keys.ts`): `const row = focusSibling(event, '.my-list__row')` on the list's `keydown`.

## Rules that are easy to miss

- Tips stand in the block they belong to. A section «Good to know» of its own only where the tips belong to no block: the JetBrains plugin and For a team have one.
- In the phone menu the current group opens in its own place, it does not move to the top.
- On a phone (under 768 px) everything to tap is 44 px high; no text under 12 px.
  Less only where the same thing has a 44 px control beside it (a bar of the request timeline and its list, the runs of a cron job and its name) or in a line of text (the claims on MCP).

- Global CSS of a page: `<style src="~/components/features/<slug>/x.css">`, never `import './x.css'` in the script: that one is missing from the server HTML.
- Nothing random, no time and no window size during rendering: the server and the browser must draw the same.
- One line in `app/data/features.ts` (and the menu columns there), `app/data/feature-lines.ts`, `server/routes/sitemap.xml.ts` and `server/lib/llms.ts` (`/llms.txt`; tips and cases come into it by themselves) for a new page: `npm run test:features` and `npm run test:llms` check them.
