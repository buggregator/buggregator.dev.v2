import { CALL_EXAMPLES, callOf, FIRST_EXAMPLE, MOCK_RULES, storyOf, type CallDraft } from '~/data/mock-demo'
import { answerOf, moved, outcomeText } from '~/shared/lib/mock/answer'
import { matchCall } from '~/shared/lib/mock/match'

/**
 * The call the visitor writes and the five rules it falls through. Everything
 * is counted in the browser: nothing the visitor types is sent anywhere.
 *
 * Owns: the call, the rules with their order and switches, the chosen example.
 */
export function useMockRules() {
  const exampleId = ref<string | null>(FIRST_EXAMPLE)
  const draft = ref<CallDraft>({ ...CALL_EXAMPLES.find(e => e.id === FIRST_EXAMPLE)!.call })
  const rules = ref(MOCK_RULES.map(rule => ({ ...rule })))

  const call = computed(() => callOf(draft.value))
  const match = computed(() => matchCall(rules.value, call.value))
  const answer = computed(() => answerOf(rules.value, call.value, match.value))
  const story = computed(() => storyOf(rules.value, match.value))
  const outcomes = computed(() => rules.value.map((rule, i) => outcomeText(match.value.outcomes[i]!, rule, call.value)))

  function pickExample(id: string) {
    exampleId.value = id
    draft.value = { ...CALL_EXAMPLES.find(e => e.id === id)!.call }
  }

  function change(part: Partial<CallDraft>) {
    exampleId.value = null
    draft.value = { ...draft.value, ...part }
  }

  function moveRule(index: number, by: -1 | 1) {
    rules.value = moved(rules.value, index, by)
  }

  function switchRule(index: number) {
    rules.value = rules.value.map((rule, i) => i === index ? { ...rule, enabled: !rule.enabled } : rule)
  }

  return { exampleId, draft, rules, match, answer, story, outcomes, pickExample, change, moveRule, switchRule }
}
