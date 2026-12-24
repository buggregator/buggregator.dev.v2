import { OWN_PAGE_SAYS, PAGE_EXAMPLES, type ExampleId, type PageView } from '~/data/html-pages-demo'
import { answerPage, hasPicture, pageSize, pageSizeText, pageText, pageTitle } from '~/shared/lib/html-pages/page'

const TYPING_PAUSE = 300

/**
 * The hero of /features/html-pages. Owns the text of the page, the copy that
 * is drawn (it follows 300 ms after the last key) and the view. Nothing leaves
 * the browser. The first example is part of the server HTML.
 */
export function usePagePreview() {
  const source = ref(PAGE_EXAMPLES[0]!.html)
  const drawn = ref(source.value)
  const view = ref<PageView>('open')
  let timer: ReturnType<typeof setTimeout> | undefined

  function draw() {
    clearTimeout(timer)
    drawn.value = source.value
  }

  function type(text: string) {
    source.value = text
    clearTimeout(timer)
    timer = setTimeout(draw, TYPING_PAUSE)
  }

  // An example is on while its text is untouched; `null` is the visitor's own page.
  const example = computed<ExampleId | null>({
    get: () => PAGE_EXAMPLES.find(e => e.html === source.value)?.id ?? null,
    set: (id) => {
      source.value = PAGE_EXAMPLES.find(e => e.id === id)!.html
      draw()
    },
  })

  onBeforeUnmount(() => clearTimeout(timer))

  const answer = computed(() => answerPage(drawn.value))
  const isTaken = computed(() => answer.value.status === 200)
  const isTextOnly = computed(() => isTaken.value && view.value === 'feed' && !hasPicture(drawn.value))

  const title = computed(() => isTaken.value ? pageTitle(drawn.value) : 'Nothing to show')
  const size = computed(() => pageSizeText(pageSize(drawn.value)))
  const cardText = computed(() => isTextOnly.value ? pageText(drawn.value) : '')

  const says = computed(() => {
    if (!isTaken.value) return drawn.value.trim() ? 'A page over 1 MB is refused.' : 'An empty page is refused.'
    if (isTextOnly.value) return 'Over 32 KB the feed shows the text of a page instead of its picture.'
    return (PAGE_EXAMPLES.find(e => e.html === drawn.value)?.says ?? OWN_PAGE_SAYS)[view.value]
  })

  return { source, drawn, view, example, answer, isTaken, isTextOnly, title, size, cardText, says, type }
}
