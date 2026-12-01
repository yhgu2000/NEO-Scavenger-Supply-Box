import { useState } from 'react'
import { ChevronDown, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n/context'
import type { MessageKey } from '@/i18n/messages'

export type ResetTarget = 'current' | 'vanilla' | 'preset'

interface ResetOption {
  readonly id: ResetTarget
  readonly label: MessageKey
  readonly hint: MessageKey
}

const OPTIONS: readonly ResetOption[] = [
  { id: 'current', label: 'reset.current', hint: 'reset.currentHint' },
  { id: 'vanilla', label: 'reset.vanilla', hint: 'reset.vanillaHint' },
  { id: 'preset', label: 'reset.preset', hint: 'reset.presetHint' },
]

interface ResetMenuProps {
  readonly onPick: (target: ResetTarget) => void
}

/**
 * 右上角的重置菜单。默认什么都不做——尤其是「预设」，
 * 必须玩家自己点一下才会覆盖当前编辑状态。
 */
export function ResetMenu({ onPick }: ResetMenuProps) {
  const [open, setOpen] = useState(false)
  const { t } = useI18n()

  return (
    <div className="relative">
      <Button
        size="sm"
        variant="ghost"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
      >
        <RotateCcw />
        {t('reset.title')}
        <ChevronDown className="opacity-50" />
      </Button>

      {open ? (
        <>
          {/* 点空白处收起 */}
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />

          <div
            role="menu"
            className="absolute top-full right-0 z-40 mt-1 w-64 rounded-lg border border-border bg-card p-1 shadow-lg"
          >
            {OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                role="menuitem"
                className="flex w-full flex-col gap-0.5 rounded-md px-2.5 py-2 text-left hover:bg-muted"
                onClick={() => {
                  setOpen(false)
                  onPick(option.id)
                }}
              >
                <span className="text-sm text-foreground">{t(option.label)}</span>
                <span className="text-[11px] leading-snug text-muted-foreground">
                  {t(option.hint)}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}
