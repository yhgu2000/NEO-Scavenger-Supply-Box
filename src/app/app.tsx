import { useState } from 'react'
import { LaunchScreen } from '@/components/launch/launch-screen'
import { Workspace } from '@/components/workspace/workspace'
import { detectLocale } from '@/i18n/detect-locale'
import { I18nProvider } from '@/i18n/provider'
import type { Locale } from '@/i18n/messages'
import { loadGame, type LoadedGame } from '@/lib/game/load-game'

/**
 * 页面层：只负责"换游戏目录"和"换语言"这两件事，
 * 编辑状态在 Workspace 内部。
 */
export function App() {
  // 惰性初始化：只在挂载时按浏览器语言猜一次，之后完全由用户控制
  const [locale, setLocale] = useState<Locale>(detectLocale)
  const [game, setGame] = useState<LoadedGame | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function handlePick(files: FileList) {
    setLoading(true)
    setError(null)
    try {
      const loaded = await loadGame(files)
      setGame(loaded)
    } catch (cause) {
      setError(cause)
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    game?.directory.dispose()
    setGame(null)
  }

  return (
    <I18nProvider locale={locale} onLocaleChange={setLocale}>
      {game ? (
        <Workspace game={game} onReset={handleReset} />
      ) : (
        <LaunchScreen loading={loading} error={error} onPick={handlePick} />
      )}
    </I18nProvider>
  )
}
