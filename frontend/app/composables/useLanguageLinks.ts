/**
 * The site's languages as real links to the same page in each language, so
 * every version is a findable address. A page that exists only in English
 * (features/*, tips) links to that language's home page.
 * Used by the header's LanguageSwitcher and the footer's language row.
 */
export function useLanguageLinks() {
  const { locale, locales } = useI18n()
  const switchLocalePath = useSwitchLocalePath()
  const localePath = useLocalePath()

  // The server never sees the «#…» of an address: it joins after mount.
  const isMounted = ref(false)
  onMounted(() => { isMounted.value = true })
  const hrefOf = (code: string) => {
    const href = switchLocalePath(code) || localePath('/', code)
    return isMounted.value ? href : href.replace(/#.*$/, '')
  }

  return computed(() =>
    (locales.value as Array<{ code: string, name: string }>).map(loc => ({
      code: loc.code,
      name: loc.name,
      href: hrefOf(loc.code),
      current: loc.code === locale.value,
    })),
  )
}
