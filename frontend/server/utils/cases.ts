import { parseCase, checkCaseRelated, type Case } from '../lib/cases'

// Case files are bundled as Nitro server assets (nuxt.config: nitro.serverAssets,
// base «cases»). Parsed once per process; in dev on every call, so edits show.
let cache: Promise<Case[]> | null = null

async function load(): Promise<Case[]> {
  const storage = useStorage('assets:cases')
  const keys = (await storage.getKeys()).filter(k => k.endsWith('.md'))
  const cases = await Promise.all(keys.map(async (key) => {
    const source = await storage.getItem<string>(key)
    return parseCase(key.replace(/\.md$/, ''), String(source ?? ''))
  }))
  const errors = checkCaseRelated(cases, new Set((await loadTips()).map(t => t.slug)))
  if (errors.length) throw new Error(errors.join('; '))
  return cases.sort((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title))
}

// All cases, newest first.
export function loadCases(): Promise<Case[]> {
  if (import.meta.dev || !cache) {
    cache = load()
    cache.catch(() => { cache = null })
  }
  return cache
}
