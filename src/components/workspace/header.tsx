import { FolderOpen, Info } from 'lucide-react'
import { LanguageToggle } from '@/components/common/language-toggle'
import { Button } from '@/components/ui/button'
import { ResetMenu, type ResetTarget } from '@/components/workspace/reset-menu'
import { useI18n } from '@/i18n/context'
import type { GameStats } from '@/lib/game/directory'

interface WorkspaceHeaderProps {
  readonly directoryName: string
  readonly stats: GameStats
  readonly modItems: number
  readonly issueCount: number
  readonly onChangeFolder: () => void
  readonly onAbout: () => void
  readonly onSettings: () => void
  readonly onDownload: () => void
  readonly onReset: (target: ResetTarget) => void
}

/**
 * 顶栏三段：标题 + 关于 / 目录状态（语言、目录、换目录）/ 操作（参数、下载、重置）。
 * 只做大屏，不做窄屏折叠。
 */
export function WorkspaceHeader({
  directoryName,
  stats,
  modItems,
  issueCount,
  onChangeFolder,
  onAbout,
  onSettings,
  onDownload,
  onReset,
}: WorkspaceHeaderProps) {
  const { t } = useI18n()

  return (
    <header className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 border-b border-border/60 px-5 py-3">
      <div className="flex min-w-0 items-center gap-1">
        <span className="truncate text-sm font-medium text-foreground">{t('app.title')}</span>
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label={t('header.about')}
          title={t('header.about')}
          onClick={onAbout}
        >
          <Info />
        </Button>
        {issueCount > 0 ? (
          <span className="shrink-0 text-xs text-destructive">
            {t('header.invalid', { count: issueCount })}
          </span>
        ) : null}
      </div>

      <div className="flex items-center justify-self-center">
        <LanguageToggle />
        <div className="flex min-w-0 flex-col items-center px-2">
          <span className="max-w-[14rem] truncate text-sm text-foreground" title={directoryName}>
            {directoryName || '—'}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {t('header.stats', {
              items: stats.items,
              mod: modItems,
              images: stats.images,
            })}
          </span>
        </div>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={t('header.changeFolder')}
          title={t('header.changeFolder')}
          onClick={onChangeFolder}
        >
          <FolderOpen />
        </Button>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button size="sm" variant="ghost" onClick={onSettings}>
          {t('header.settings')}
        </Button>
        <Button size="sm" disabled={issueCount > 0} onClick={onDownload}>
          {t('header.download')}
        </Button>
        <ResetMenu onPick={onReset} />
      </div>
    </header>
  )
}
