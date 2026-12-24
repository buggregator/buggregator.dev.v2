// A dumped value as data. The page draws it as text, so nothing of the HTML
// that VarDumper made, its script least of all, gets into the page.

export type Access = 'public' | 'protected' | 'private'
export type DumpValue = {
  type: 'object' | 'array' | 'string' | 'number' | 'const'
  text: string
  /** The number of an object, «#6». */
  ref?: string
  children?: DumpProperty[]
}
export type DumpProperty = { access: Access | 'index' | 'meta', name: string, value: DumpValue }

/** The sign VarDumper puts in front of a property. */
export const ACCESS_SIGNS: Record<DumpProperty['access'], string> = { public: '+', protected: '#', private: '-', index: '', meta: '' }

export const childPath = (path: string, name: string) => (path ? `${path}.${name}` : name)

/** The paths of all values under `value` that can be opened, from top to bottom. */
export function branchPaths(value: DumpValue, path = ''): string[] {
  return (value.children ?? []).flatMap(({ name, value: child }) => {
    if (!child.children) return []
    const own = childPath(path, name)
    return [own, ...branchPaths(child, own)]
  })
}
