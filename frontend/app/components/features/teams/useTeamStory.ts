import { feedOf, LAST_PLAYED, STEP_MS, STORY, type PersonId, type ProjectChoice } from './story'

/**
 * The hero's story: the step on show and what each person has chosen in their
 * own window. It plays from the first step to «Max signs in» and stops for
 * good at the first click or focus (`stop`). With «reduce motion» that last
 * step stands there at once. The server renders the first step.
 *
 * Owns: the timer, the projects and the themes of the windows.
 */
export function useTeamStory() {
  const index = ref(0)
  // The step has just changed: new rows and messages may move in.
  const isMoving = ref(false)
  const isTouched = ref(false)
  const projects = reactive<Record<PersonId, ProjectChoice>>({ ida: 'staging', max: 'all', eve: 'all' })
  const isLight = reactive<Record<PersonId, boolean>>({ ida: true, max: false, eve: false })

  const step = computed(() => STORY[index.value]!)
  const feed = computed(() => feedOf(step.value))
  const freshIds = computed(() => new Set(isMoving.value ? feed.value.slice(0, step.value.fresh ?? 0).map(e => e.id) : []))

  let timer: ReturnType<typeof setTimeout> | undefined

  function stop() {
    clearTimeout(timer)
    isTouched.value = true
  }

  function show(next: number) {
    index.value = next
    isMoving.value = true
  }

  function go(next: number) {
    stop()
    show(next)
  }

  function pickProject(person: PersonId, project: ProjectChoice) {
    stop()
    isMoving.value = false
    projects[person] = project
  }

  function toggleTheme(person: PersonId) {
    stop()
    isMoving.value = false
    isLight[person] = !isLight[person]
  }

  function playOn() {
    timer = setTimeout(() => {
      show(index.value + 1)
      if (index.value < LAST_PLAYED) playOn()
    }, STEP_MS)
  }

  onMounted(() => {
    // Someone may have clicked before the page came alive.
    if (isTouched.value) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) index.value = LAST_PLAYED
    else playOn()
  })
  onUnmounted(() => clearTimeout(timer))

  return { index, step, feed, freshIds, isMoving, isTouched, projects, isLight, stop, go, pickProject, toggleTheme }
}
