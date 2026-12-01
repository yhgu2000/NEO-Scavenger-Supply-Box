import { useReducer, useState } from 'react'
import { LanguageToggle } from '@/components/common/language-toggle'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ItemGrid } from '@/components/items/item-grid'
import { ModEditor } from '@/components/mod/mod-editor'
import { ExportDialog } from '@/components/workspace/export-dialog'
import { useI18n } from '@/i18n/context'
import type { ItemType } from '@/lib/game/catalog'
import type { LoadedGame } from '@/lib/game/load-game'
import { appendRef, createItemRef, type TreasureToken } from '@/lib/game/item-code'
import { downloadBytes } from '@/lib/download'
import { MOD_ARCHIVE_NAME, buildModZip } from '@/mod/export'
import { MOD_SLOTS, initialTokens, type SlotId } from '@/mod/slots'

interface WorkspaceState {
  readonly slot: SlotId
  readonly content: Record<SlotId, readonly TreasureToken[]>
}

type WorkspaceAction =
  | { readonly type: 'slot/selected'; readonly slot: SlotId }
  | {
      readonly type: 'tokens/changed'
      readonly slot: SlotId
      readonly tokens: readonly TreasureToken[]
    }

const INITIAL_STATE: WorkspaceState = {
  slot: 'supply',
  content: initialTokens(),
}

function workspaceReducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
  switch (action.type) {
    case 'slot/selected':
      return { ...state, slot: action.slot }
    case 'tokens/changed':
      return { ...state, content: { ...state.content, [action.slot]: action.tokens } }
    default:
      return state
  }
}

interface WorkspaceProps {
  readonly game: LoadedGame
  readonly onReset: () => void
}

export function Workspace({ game, onReset }: WorkspaceProps) {
  const [state, dispatch] = useReducer(workspaceReducer, INITIAL_STATE)
  const [exportOpen, setExportOpen] = useState(false)
  const { t } = useI18n()

  const { catalog, directory, stats } = game

  const issueCount = [...state.content.supply, ...state.content.store].filter(
    (token) => token.kind === 'ref' && token.ref.issue !== null,
  ).length

  function handlePick(item: ItemType) {
    const slot = MOD_SLOTS.find((entry) => entry.id === state.slot)
    if (!slot) return

    const ref = createItemRef({
      // 引用同一命名空间时不写前缀，跨命名空间才写
      namespace: item.namespace === slot.namespace ? null : item.namespace,
      groupId: item.groupId,
      subgroupId: item.subgroupId,
      min: 1,
      max: 1,
    })

    dispatch({
      type: 'tokens/changed',
      slot: state.slot,
      tokens: appendRef(state.content[state.slot], ref),
    })
  }

  function handleExport() {
    if (issueCount > 0) return
    downloadBytes(MOD_ARCHIVE_NAME, buildModZip(state.content), 'application/zip')
    setExportOpen(true)
  }

  return (
    <div className="flex h-svh flex-col bg-background">
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border/60 px-3 py-2 sm:px-5 sm:py-3">
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">{t('app.title')}</span>
            <Badge variant="outline">{directory.name}</Badge>
          </div>
          <span className="hidden truncate text-xs text-muted-foreground sm:block">
            {t('header.stats', {
              items: stats.items,
              mod: catalog.modItems.length,
              images: stats.images,
            })}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          {issueCount > 0 ? (
            <span className="text-xs text-destructive">
              {t('header.invalid', { count: issueCount })}
            </span>
          ) : null}
          <LanguageToggle />
          <Button size="sm" variant="ghost" onClick={onReset}>
            {t('header.changeFolder')}
          </Button>
          <Button size="sm" disabled={issueCount > 0} onClick={handleExport}>
            {t('header.download')}
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <ItemGrid items={catalog.allItems} directory={directory} onPick={handlePick} />
        <ModEditor
          catalog={catalog}
          directory={directory}
          activeSlot={state.slot}
          content={state.content}
          onSelectSlot={(slot) => dispatch({ type: 'slot/selected', slot })}
          onTokensChange={(slot, tokens) => dispatch({ type: 'tokens/changed', slot, tokens })}
        />
      </div>

      {exportOpen ? <ExportDialog onClose={() => setExportOpen(false)} /> : null}
    </div>
  )
}
