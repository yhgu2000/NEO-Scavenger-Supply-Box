import { useState } from 'react'
import { LaunchScreen } from '@/components/launch/launch-screen'
import { Workspace } from '@/components/workspace/workspace'
import { loadGame, type LoadedGame } from '@/lib/game/load-game'

/**
 * 页面层：只负责"换游戏目录"这一个动作，编辑状态在 Workspace 内部。
 */
export function App() {
  const [game, setGame] = useState<LoadedGame | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handlePick(files: FileList) {
    setLoading(true)
    setError(null)
    try {
      const loaded = await loadGame(files)
      setGame(loaded)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '读取游戏目录失败')
    } finally {
      setLoading(false)
    }
  }

  function handleReset() {
    game?.directory.dispose()
    setGame(null)
  }

  if (!game) {
    return <LaunchScreen loading={loading} error={error} onPick={handlePick} />
  }

  return <Workspace game={game} onReset={handleReset} />
}
