// The worker of /features/dumps: ray()->pause() before each receipt.

export type ReceiptRun = { sent: number, isStopped: boolean }
export type ReceiptState = 'sent' | 'next' | 'waiting' | 'unsent'

export const RUN_START: ReceiptRun = { sent: 0, isStopped: false }

export const isRunOver = (run: ReceiptRun, total: number) => run.isStopped || run.sent >= total

export function receiptState(run: ReceiptRun, index: number): ReceiptState {
  if (index < run.sent) return 'sent'
  if (run.isStopped) return 'unsent'
  return index === run.sent ? 'next' : 'waiting'
}
