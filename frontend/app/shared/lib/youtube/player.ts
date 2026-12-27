// The YouTube player in a frame, without YouTube's own script: the address of
// the frame and the messages it exchanges with the page (#13216).
export const YOUTUBE_ORIGIN = 'https://www.youtube-nocookie.com'

/** The frame has not loaded in this time: no way to YouTube. A slow network gets its time. */
export const LOAD_TIMEOUT = 10000
/** The frame has loaded, but not a word from the player: it is an error page. */
export const ANSWER_TIMEOUT = 4000
/** The first picture still loading after this time: YouTube is too slow here. */
export const STALL_TIMEOUT = 8000

/**
 * Starts at once (the visitor has clicked), with the captions of the page's
 * language where the video has them, and offers only our videos at the end.
 */
export function playerUrl(id: string, language: string, pageOrigin: string, start = 0): string {
  const query = new URLSearchParams({
    autoplay: '1',
    rel: '0',
    playsinline: '1',
    hl: language,
    cc_load_policy: '1',
    cc_lang_pref: language,
    enablejsapi: '1',
    origin: pageOrigin,
    ...(start && { start: String(start) }),
  })
  return `${YOUTUBE_ORIGIN}/embed/${id}?${query}`
}

// What the page says to the player: «I listen», then what it wants to hear.
export const GREETING: string[] = [
  { event: 'listening' },
  ...['onError', 'onStateChange'].map(name => ({ event: 'command', func: 'addEventListener', args: [name] })),
].map(message => JSON.stringify({ id: 1, channel: 'widget', ...message }))

/** «Go to this second and play». */
export const seekWords = (second: number): string[] =>
  [{ func: 'seekTo', args: [second, true] }, { func: 'playVideo', args: [] }]
    .map(command => JSON.stringify({ id: 1, channel: 'widget', event: 'command', ...command }))

export type PlayerNews = 'answer' | 'playing' | 'paused' | 'buffering' | 'error'

const STATES: Record<number, PlayerNews> = { 1: 'playing', 2: 'paused', 3: 'buffering' }

/** What a message of the player means for us; null: it is not one. */
export function playerNews(data: unknown): PlayerNews | null {
  if (typeof data !== 'string') return null
  let message
  try {
    message = JSON.parse(data)
  }
  catch {
    return null
  }
  if (typeof message?.event !== 'string') return null
  if (message.event === 'onError') return 'error'
  const state = message.event === 'onStateChange' ? message.info : message.info?.playerState
  return STATES[state] ?? 'answer'
}
