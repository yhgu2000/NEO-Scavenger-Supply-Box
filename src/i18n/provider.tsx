import { useEffect, useMemo, type ReactNode } from 'react'
import { I18nContext, type I18nValue } from './context'
import { MESSAGES, type Locale } from './messages'
import { createTranslator } from './translate'

interface I18nProviderProps {
  readonly locale: Locale
  readonly onLocaleChange: (locale: Locale) => void
  readonly children: ReactNode
}

export function I18nProvider({ locale, onLocaleChange, children }: I18nProviderProps) {
  const t = useMemo(() => createTranslator(locale), [locale])

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en'
    document.title = MESSAGES[locale]['app.title']
  }, [locale])

  const value = useMemo<I18nValue>(
    () => ({ locale, setLocale: onLocaleChange, t }),
    [locale, onLocaleChange, t],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
