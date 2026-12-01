import type { TFunction } from './context'
import { MESSAGES, type Locale } from './messages'

/**
 * 在 Provider 之外也需要翻译（例如页面层要报错），所以单独抽出来。
 */
export function createTranslator(locale: Locale): TFunction {
  return (key, vars) => {
    const template = MESSAGES[locale][key] ?? key
    if (!vars) return template
    return template.replace(/\{(\w+)\}/g, (match, name: string) => {
      const value = vars[name]
      return value === undefined ? match : String(value)
    })
  }
}
