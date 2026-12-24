/**
 * ↑ and ↓ in a list of buttons: the focus goes to the visible row before or
 * after the one with the focus. Returns that row, or null when nothing moved.
 */
export function focusSibling(event: KeyboardEvent, rowSelector: string): HTMLElement | null {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
  const current = (event.target as HTMLElement).closest<HTMLElement>(rowSelector)
  if (!step || !current) return null
  event.preventDefault()
  const rows = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(rowSelector)].filter(row => row.offsetParent)
  const next = rows[rows.indexOf(current) + step] ?? null
  next?.focus()
  return next
}
