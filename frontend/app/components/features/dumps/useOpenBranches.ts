import type { Ref } from 'vue'
import { branchPaths, type DumpValue } from '~/shared/lib/dumps/tree'

/** Which branches of a dump are open. Each opens on its own, or all at once. */
export function useOpenBranches(value: DumpValue, start: string[] = []) {
  const paths = branchPaths(value)
  const open = ref<ReadonlySet<string>>(new Set(start))
  const isAllOpen = computed(() => paths.every(path => open.value.has(path)))

  function toggle(path: string) {
    const next = new Set(open.value)
    if (!next.delete(path)) next.add(path)
    open.value = next
  }

  function setAll(isOpen: boolean) {
    open.value = new Set(isOpen ? paths : [])
  }

  return { open: readonly(open) as Readonly<Ref<ReadonlySet<string>>>, isAllOpen, toggle, setAll }
}
