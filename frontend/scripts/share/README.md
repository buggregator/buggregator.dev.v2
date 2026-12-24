# Share pictures

What a chat shows for a link of ours: og:image, 1200 × 630, JPEG up to 150 KB, one per page.

```
CHROME_PATH=/path/to/chrome npm run share                          # the site, into public/og/
CHROME_PATH=/path/to/chrome npm run share -- sms xdebug            # only these
npm run share:docs-list -- /path/to/docs                           # the list of docs pages, after one is added there
CHROME_PATH=/path/to/chrome npm run share -- --docs=/path/to/docs  # the docs, into docs/public/og/ of that copy
```

Needs what the site has already: `playwright-core`, `markdown-it`, `yaml`, `scripts/brand/`, `public/fonts/`. No request leaves the machine.
It ends with code 1 and names the picture when words do not fit or a file is too heavy.

| File | What |
| --- | --- |
| `pages.ts` | the data: path, name, promise, drawing, ground. A new feature: one line in `PROMISES` |
| `template.ts` | the picture: places, sizes, colours, code |
| `scenes.ts` | four drawings made for these pictures; the rest are `scripts/brand/scenes.cjs`, the drawings of the pages |
| `docs.json` | pages of the docs, made by `docs-list.ts` |
| `share.ts` | the command |

## Where the files go

The page finds its picture by its path: `app/composables/useSharePicture.ts`. `npm run test:share` fails while a page of the sitemap has none.

- Feature: `/og/features/<last part of the path>.jpg`. Tip: `/og/tips/<slug>.jpg`, case: `/og/cases/<slug>.jpg`.
- `/` → `/og/home.jpg` (also /ru and /es), `/tips` → `/og/tips.jpg`, `/sponsors` → `/og/sponsors.jpg`, anything else → `/og/common.jpg`.
- Docs: `docs/public/og/<path>.jpg` in the docs repository, which serves them itself; `common.jpg` there is for a page without one.
- `/buggregator.png` is no page's picture any more, but other sites show it: keep the file.

## Rules

- What matters stands in the middle 630 px: some apps cut a square out of the picture.
- Title: two lines at most, the size is found by itself; a longer one ends with «…».
- The site is dark or blue, the docs are light. One orange thing in a picture. Braces only in the logo and the drawings.
