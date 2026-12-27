// Cases (/cases): one Markdown file per case, `content/cases/<slug>.md` (#9860).
// A case is a longer, article-style walk-through (problem → API → runnable
// examples → limits) than a tip. Pure functions only, so `node --test` runs them.
//
// File format (copywriter, #9858):
//   ---
//   slug, title (≤ 70), description (≤ 160), related (tip slugs),
//   feature_page (the feature it is about, for the breadcrumb and the card),
//   checked: { date, version }, published (optional date), docs (optional URL)
//   ---
//   Lead paragraph(s), then `## ` sections in any order.
//   Fenced code: ```ts title="tests/a.spec.ts" — the file name heads the box.
//   Consecutive fences with the same group="…" render as tabs, labelled by
//   tab="…" (else the title, else the language).
//   Screenshots: ![alt](/img/cases/x.webp "1440x900 780x1500"), see tipImages.
import { FEATURE_PAGES } from '../../app/data/features.ts'
import { countWords, fenceAttrs, splitBody, splitFrontmatter, tipImages, tipMarkdown } from './tips.ts'

type Token = ReturnType<ReturnType<typeof tipMarkdown>['parse']>[number]

export type CaseBlock =
  | { kind: 'html', html: string }
  | { kind: 'tabs', group: string, tabs: Array<{ label: string, html: string }> }

export interface CaseSection {
  title: string
  // Anchor for the in-page contents: «Follow the reset link with Dusk» → follow-the-reset-link-with-dusk.
  id: string
  blocks: CaseBlock[]
}

export interface CaseSummary {
  slug: string
  title: string
  description: string
  feature: { label: string, to: string }
  published: string
  modified: string
}

export interface Case extends CaseSummary {
  docs: string | null
  related: string[]
  checked: { date: string, version: string }
  leadHtml: string
  sections: CaseSection[]
  wordCount: number
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function anchorId(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

/** Markdown of one section → html runs and tab groups, in order. */
export function sectionBlocks(markdown: string): CaseBlock[] {
  const md = tipMarkdown()
  const tokens = md.parse(markdown, {})
  const blocks: CaseBlock[] = []
  let run: Token[] = []
  const flush = () => {
    if (run.length) blocks.push({ kind: 'html', html: md.renderer.render(run, md.options, {}) })
    run = []
  }
  for (const token of tokens) {
    const { lang, attrs } = token.type === 'fence' ? fenceAttrs(token.info) : { lang: '', attrs: {} as Record<string, string> }
    if (token.type === 'fence' && attrs.group) {
      const html = md.renderer.render([token], md.options, {})
      const label = attrs.tab || attrs.title || lang || 'Code'
      const last = blocks.at(-1)
      if (!run.length && last?.kind === 'tabs' && last.group === attrs.group) {
        last.tabs.push({ label, html })
      } else {
        flush()
        blocks.push({ kind: 'tabs', group: attrs.group, tabs: [{ label, html }] })
      }
      continue
    }
    run.push(token)
  }
  flush()
  return blocks
}

function str(data: Record<string, unknown>, key: string, errors: string[], required = true): string {
  const v = data[key]
  if (v === undefined || v === null || v === '') {
    if (required) errors.push(`${key}: required`)
    return ''
  }
  if (v instanceof Date) return v.toISOString().slice(0, 10)
  if (typeof v !== 'string' && typeof v !== 'number') {
    errors.push(`${key}: must be text`)
    return ''
  }
  return String(v)
}

// Parses one file. Throws with every problem listed, so a broken case fails
// the build instead of rendering half.
export function parseCase(fileSlug: string, source: string): Case {
  const errors: string[] = []
  let parts: ReturnType<typeof splitFrontmatter>
  try {
    parts = splitFrontmatter(source)
  } catch (e) {
    throw new Error(`case ${fileSlug}: frontmatter: ${(e as Error).message.split('\n')[0]}`)
  }
  const { data, body } = parts

  const slug = str(data, 'slug', errors)
  if (slug && slug !== fileSlug) errors.push(`slug: «${slug}» differs from the file name «${fileSlug}»`)
  if (slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) errors.push('slug: lowercase words joined by hyphens')
  const title = str(data, 'title', errors)
  if (title.length > 70) errors.push(`title: ${title.length} chars, max 70`)
  const description = str(data, 'description', errors)
  if (description.length > 160) errors.push(`description: ${description.length} chars, max 160`)
  const docs = str(data, 'docs', errors, false) || null
  if (docs && !/^https:\/\//.test(docs)) errors.push('docs: an https URL')

  const featurePage = str(data, 'feature_page', errors)
  const feature = Object.values(FEATURE_PAGES).find(f => f.to === featurePage)
  if (featurePage && !feature) errors.push(`feature_page: «${featurePage}» is no feature page`)

  const relatedRaw = data.related ?? []
  const related = Array.isArray(relatedRaw) ? relatedRaw.map(String) : []
  if (!Array.isArray(relatedRaw)) errors.push('related: must be a list of tip slugs')

  const checkedRaw = (data.checked ?? {}) as Record<string, unknown>
  const checked = { date: str(checkedRaw, 'date', errors), version: str(checkedRaw, 'version', errors) }
  if (checked.date && !DATE_RE.test(checked.date)) errors.push('checked.date: YYYY-MM-DD')
  const published = str(data, 'published', errors, false) || checked.date
  if (published && !DATE_RE.test(published)) errors.push('published: YYYY-MM-DD')

  const { answer: lead, sections } = splitBody(body)
  if (!lead) errors.push('body: the lead paragraph before the first «## » is missing')
  if (!sections.length) errors.push('body: no «## » sections')
  const ids = sections.map(s => anchorId(s.title))
  ids.forEach((id, i) => { if (ids.indexOf(id) !== i) errors.push(`section «${sections[i]!.title}»: same anchor as an earlier one`) })
  for (const img of tipImages(source)) {
    if (!img.alt.trim()) errors.push(`image ${img.src}: alt text required`)
  }
  if (errors.length) throw new Error(`case ${fileSlug}: ${errors.join('; ')}`)

  return {
    slug,
    title,
    description,
    feature: { label: feature!.label, to: feature!.to },
    docs,
    related,
    checked,
    published,
    modified: checked.date > published ? checked.date : published,
    leadHtml: tipMarkdown().render(lead),
    sections: sections.map((s, i) => ({ title: s.title, id: ids[i]!, blocks: sectionBlocks(s.markdown) })),
    wordCount: countWords(body),
  }
}

export function toCaseSummary(c: Case): CaseSummary {
  const { slug, title, description, feature, published, modified } = c
  return { slug, title, description, feature, published, modified }
}

// Related tips must exist.
export function checkCaseRelated(cases: Case[], tipSlugs: Set<string>): string[] {
  return cases.flatMap(c => c.related.filter(r => !tipSlugs.has(r)).map(r => `case ${c.slug}: related tip «${r}» does not exist`))
}
