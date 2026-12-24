// The last good answer of a source, kept in memory: everyone gets it at once,
// and a source that fails or refuses does not take it away.
export type LastGoodOptions<T> = {
  /** How long an answer is given without asking the source again. */
  freshMs: number
  /** How long to leave the source alone after a failure, while there is an older answer. */
  retryMs: number
  /** An answer that says nothing yet counts as a failure. */
  isGood?: (value: T) => boolean
  now?: () => number
}

export function lastGood<T>(load: () => Promise<T>, options: LastGoodOptions<T>): () => Promise<T> {
  const { freshMs, retryMs, isGood = () => true, now = Date.now } = options
  let kept: { value: T } | undefined
  let askAgainAt = 0
  let pending: Promise<T> | undefined

  async function ask(): Promise<T> {
    try {
      const value = await load()
      if (!isGood(value)) throw new Error('the answer has no data yet')
      kept = { value }
      askAgainAt = now() + freshMs
      return value
    } catch (error) {
      askAgainAt = now() + retryMs
      throw error
    } finally {
      pending = undefined
    }
  }

  // One question at a time, however many ask.
  const refresh = () => pending ??= ask()

  return async () => {
    if (!kept) return refresh()
    // Nobody waits for the refresh; the next one gets its answer.
    if (now() >= askAgainAt) refresh().catch(() => {})
    return kept.value
  }
}
