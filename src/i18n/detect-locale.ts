import type { Locale } from './messages'

/**
 * 按浏览器语言猜一个初始值。
 *
 * 只作为 useState 的惰性初始化用一次，不参与后续渲染——本应用没有 SSR，
 * 首帧就在客户端，所以这里读 navigator 不会造成水合不一致。
 */
export function detectLocale(): Locale {
  if (typeof navigator === 'undefined') return 'en'

  const candidates =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language]

  const prefersChinese = candidates.some((tag) =>
    typeof tag === 'string' ? tag.toLowerCase().startsWith('zh') : false,
  )

  return prefersChinese ? 'zh' : 'en'
}
