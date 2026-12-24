import { PROVIDER_SECONDS } from './payment-run.ts'

// The file open in the drawn IDE, in the pieces an editor colours.
export type CodeKind = 'keyword' | 'name' | 'string'
export type IdeCodeLine = {
  no: number
  pieces: Array<{ text: string, kind?: CodeKind }>
  // Left out on a phone: braces and empty lines.
  isOptional?: boolean
}

export const TIMEOUT_LINE = 13
export const THROW_LINE = 16
export const RETURN_LINE = 18

const k = (text: string) => ({ text, kind: 'keyword' as const })
const f = (text: string) => ({ text, kind: 'name' as const })
const s = (text: string) => ({ text, kind: 'string' as const })
const t = (text: string) => ({ text })

/** `PaymentClient.php`; line 13 goes on with the timeout the visitor sets. */
export function paymentClient(timeout: number): IdeCodeLine[] {
  return [
    { no: 7, pieces: [k('final class'), t(' PaymentClient')], isOptional: true },
    { no: 8, pieces: [t('{')], isOptional: true },
    { no: 9, pieces: [t('    '), k('public function'), t(' '), f('capture'), t('(Order $order): Charge')] },
    { no: 10, pieces: [t('    {')] },
    { no: 11, pieces: [t('        '), f('dump'), t('($order);')] },
    { no: 12, pieces: [], isOptional: true },
    { no: TIMEOUT_LINE, pieces: [t('        $answer = $this->'), f('charge'), t('($order, ')] },
    { no: 14, pieces: [], isOptional: true },
    { no: 15, pieces: [t('        '), k('if'), t(' ($answer === '), k('null'), t(') {')] },
    { no: THROW_LINE, pieces: [t('            '), k('throw new'), t(' PaymentTimeout('), s(`'No answer after ${timeout.toFixed(2)} s'`), t(');')] },
    { no: 17, pieces: [t('        }')] },
    { no: RETURN_LINE, pieces: [t('        '), k('return'), t(' Charge::'), f('from'), t('($answer);')] },
    { no: 19, pieces: [t('    }')] },
    { no: 20, pieces: [t('}')], isOptional: true },
  ]
}

export const CAPTURED_LINE = `Payment captured for NW-20418: 84.50 EUR, provider answered in ${PROVIDER_SECONDS} s`
