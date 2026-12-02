import { useState } from 'react'
import { ArrowUpDown, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n/context'
import type { MessageKey } from '@/i18n/messages'
import type { SortMode } from '@/lib/game/sort-treasures'

interface SortOption {
  readonly id: SortMode
  readonly label: MessageKey
  readonly hint: MessageKey
}

const OPTIONS: readonly SortOption[] = [
  { id: 'name', label: 'editor.sortByName', hint: 'editor.sortByNameHint' },
  { id: 'code', label: 'editor.sortByCode', hint: 'editor.sortByCodeHint' },
]

interface SortMenuProps {
  readonly disabled: boolean
  readonly onPick: (mode: SortMode) => void
}

/** 编辑列表右上角的排序菜单：按名称 / 按物品代号 */
export function SortMenu({ disabled, onPick }: SortMenuProps) {
  const [open, setOpen] = useState(false)
  const { t } = useI18n()

  return (
    <div className="relative">
      <Button
        size="xs"
        variant="ghost"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
      >
        <ArrowUpDown />
        {t('editor.sort')}
        <ChevronDown className="opacity-50" />
      </Button>

      {open ? (
        <>
          {/* 点空白处收起 */}
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />

          <div
            role="menu"
            className="absolute top-full right-0 z-40 mt-1 w-56 rounded-lg border border-border bg-card p-1 shadow-lg"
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
