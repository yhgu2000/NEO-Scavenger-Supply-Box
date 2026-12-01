import { useReducer, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ExportDialog } from '@/components/workspace/export-dialog'
import { ItemBrowser } from '@/components/items/item-browser'
import { TableWorkbench } from '@/components/tables/table-workbench'
import type { LoadedGame } from '@/lib/game/load-game'
import type { TreasureToken } from '@/lib/game/item-code'
import { buildModZip, type OverrideTable } from '@/lib/game/mod-export'
import { downloadBytes } from '@/lib/download'

type WorkspaceView = 'items' | 'tables'

interface WorkspaceState {
  readonly view: WorkspaceView
  readonly editingTableId: string | null
  readonly overrides: ReadonlyMap<string, readonly TreasureToken[]>
}

type WorkspaceAction =
  | { readonly type: 'view/changed'; readonly view: WorkspaceView }
  | { readonly type: 'table/selected'; readonly id: string }
  | { readonly type: 'table/tokens'; readonly id: string; readonly tokens: readonly TreasureToken[] }
  | { readonly type: 'table/reset'; readonly id: string }

const INITIAL_STATE: WorkspaceState = {
  view: 'items',
  editingTableId: null,
  overrides: new Map(),
}

function workspaceReducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
  switch (action.type) {
    case 'view/changed':
      return { ...state, view: action.view }
    case 'table/selected':
      return { ...state, editingTableId: action.id }
    case 'table/tokens': {
      const overrides = new Map(state.overrides)
      overrides.set(action.id, action.tokens)
      return { ...state, overrides }
    }
    case 'table/reset': {
      const overrides = new Map(state.overrides)
      overrides.delete(action.id)
      return { ...state, overrides }
    }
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

  const { catalog, directory, stats } = game

  const overrides: OverrideTable[] = []
  for (const [id, tokens] of state.overrides) {
    const table = catalog.tableById.get(id)
    if (table) overrides.push({ table, tokens })
  }
  overrides.sort((a, b) => Number(a.table.id) - Number(b.table.id))

  const issueCount = overrides.reduce(
    (sum, item) =>
      sum + item.tokens.filter((token) => token.kind === 'ref' && token.ref.issue !== null).length,
    0,
  )

  function handleExport() {
    if (overrides.length === 0 || issueCount > 0) return
    downloadBytes('neo-cheating-mod.zip', buildModZip(overrides), 'application/zip')
    setExportOpen(true)
  }

  return (
    <div className="flex h-svh flex-col bg-background">
      <header className="flex shrink-0 items-center gap-4 border-b border-border/60 px-5 py-3">
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">NEO Cheatings</span>
            <Badge variant="outline">{directory.name}</Badge>
          </div>
          <span className="truncate text-xs text-muted-foreground">
            {stats.items} 件物品 · {stats.tables} 张掉落表 · {stats.images} 张图片
          </span>
        </div>

        <nav className="ml-2 flex items-center gap-1">
          <Button
            size="sm"
            variant={state.view === 'items' ? 'secondary' : 'ghost'}
            onClick={() => dispatch({ type: 'view/changed', view: 'items' })}
          >
            物品
          </Button>
          <Button
            size="sm"
            variant={state.view === 'tables' ? 'secondary' : 'ghost'}
            onClick={() => dispatch({ type: 'view/changed', view: 'tables' })}
          >
            掉落表
            {overrides.length > 0 ? (
              <Badge variant="secondary" className="ml-1">
                {overrides.length}
              </Badge>
            ) : null}
          </Button>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {issueCount > 0 ? (
            <span className="text-xs text-destructive">{issueCount} 项格式有误</span>
          ) : null}
          <Button size="sm" variant="ghost" onClick={onReset}>
            换目录
          </Button>
          <Button
            size="sm"
            disabled={overrides.length === 0 || issueCount > 0}
            onClick={handleExport}
          >
            导出 mod
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {state.view === 'items' ? (
          <ItemBrowser catalog={catalog} directory={directory} />
        ) : (
          <TableWorkbench
            catalog={catalog}
            editingTableId={state.editingTableId}
            overrides={state.overrides}
            dispatch={dispatch}
          />
        )}
      </div>

      {exportOpen ? (
        <ExportDialog
          tableCount={overrides.length}
          onClose={() => setExportOpen(false)}
        />
      ) : null}
    </div>
  )
}

export type { WorkspaceAction, WorkspaceState }
