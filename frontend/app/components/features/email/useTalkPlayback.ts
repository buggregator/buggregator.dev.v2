import type { SmtpCase } from '~/data/email-demo'
import { talkPause } from '~/data/email-demo'

/**
 * Plays an SMTP conversation line by line.
 *
 * Owns: the chosen case, how many of its lines are said (`said`), and the case
 * whose outcome is shown (`finished`): it changes when the last line is said.
 * The first case is there in full, also in the server's HTML. With reduced
 * motion every case is.
 */
export function useTalkPlayback(cases: readonly SmtpCase[], firstId: string) {
  const byId = (id: string) => cases.find(c => c.id === id)!
  const chosen = shallowRef(byId(firstId))
  const finished = shallowRef(chosen.value)
  const said = ref(chosen.value.talk.length)
  let timer: ReturnType<typeof setTimeout> | undefined

  function step() {
    const { talk } = chosen.value
    said.value++
    if (said.value < talk.length) timer = setTimeout(step, talkPause(talk, said.value))
    else finished.value = chosen.value
  }

  function play(id: string) {
    clearTimeout(timer)
    chosen.value = byId(id)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      said.value = chosen.value.talk.length
      finished.value = chosen.value
      return
    }
    said.value = 0
    step()
  }

  onUnmounted(() => clearTimeout(timer))

  return { chosen, finished, said, play }
}
