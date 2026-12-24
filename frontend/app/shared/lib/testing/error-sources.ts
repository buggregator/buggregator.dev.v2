import type { ErrorCase, ErrorSource } from '../../../data/testing-demo.ts'

// What `include` of /api/assert/no-errors makes of each case.
export type JudgedCase = ErrorCase & { isError: boolean, verdict: string }

export function judge(cases: ErrorCase[], included: ErrorSource[]): JudgedCase[] {
  return cases.map((c) => {
    const isError = !c.never && included.includes(c.source)
    const verdict = isError ? 'fails the test' : c.never ? `never: ${c.never}` : `not checked: ${c.source}`
    return { ...c, isError, verdict }
  })
}

export function errorSummary(judged: JudgedCase[], included: ErrorSource[]): string {
  if (!included.length) return 'Choose at least one'
  const count = judged.filter(c => c.isError).length
  return `${count} ${count === 1 ? 'error fails' : 'errors fail'} the test`
}

/** The same check with curl. An empty `include` is a 400, so `sentry`, the default, stays. */
export const noErrorsCommand = (included: ErrorSource[]) =>
  `curl --fail-with-body -G http://127.0.0.1:8000/api/assert/no-errors \\
  --data-urlencode "since=$CURSOR" -d include=${included.join(',') || 'sentry'} -d fail_status=417`
