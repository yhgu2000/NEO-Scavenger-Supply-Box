import { createContext, useContext } from 'react'
import type { Locale, MessageKey } from './messages'

export type TFunction = (key: MessageKey, vars?: Record<string, string | number>) => string

export interface I18nValue {
  readonly locale: Locale
  readonly setLocale: (locale: Locale) => void
  readonly t: TFunction
}

export const I18nContext = createContext<I18nValue | null>(null)

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n 必须在 I18nProvider 内使用')
  return value
}
