import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { TableEditor } from '@/components/tables/table-editor'
import type { GameCatalog } from '@/lib/game/catalog'
import type { TreasureToken } from '@/lib/game/item-code'
import { parseTreasureList, serializeTreasureList } from '@/lib/game/item-code'
import type { WorkspaceAction } from '@/components/workspace/workspace'

interface TableWorkbenchProps {
  readonly catalog: GameCatalog
  readonly editingTableId: string | null
  readonly overrides: ReadonlyMap<string, readonly TreasureToken[]>
  readonly dispatch: (action: WorkspaceAction) => void
}

export function TableWorkbench({
  catalog,
  editingTableId,
  overrides,
  dispatch,
}: TableWorkbenchProps) {
  const [query, setQuery] = useState('')

  const keyword = query.trim().toLowerCase()
  const tables =
    keyword === ''
      ? catalog.tables
      : catalog.tables.filter(
          (table) => table.name.toLowerCase().includes(keyword) || table.id === keyword,
        )

  const selected = editingTableId ? catalog.tableById.get(editingTableId) : undefined
  const current = selected ?? tables[0] ?? null
  const tokens: readonly TreasureToken[] = current
    ? (overrides.get(current.id) ?? parseTreasureList(current.rawValue))
    : []

  return (
    <>
      <aside className="flex w-80 shrink-0 flex-col border-r border-border/60">
        <div className="flex flex-col gap-2 border-b border-border/60 p-3">
          <Input
            value={query}
            placeholder="搜索掉落表名或 id"
            aria-label="搜索掉落表"
            onChange={(event) => setQuery(event.target.value)}
          />
          <span className="text-xs text-muted-foreground">
            {tables.length} 张表 · 已改 {overrides.size} 张
          </span>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto py-1">
          {tables.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">没有匹配的掉落表。</p>
          ) : null}

          {tables.map((table) => {
            const active = current?.id === table.id
            const changed = overrides.has(table.id)
            return (
              <button
                key={table.id}
                type="button"
                onClick={() => dispatch({ type: 'table/selected', id: table.id })}
                className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm transition-colors ${
                  active ? 'bg-secondary text-secondary-foreground' : 'text-foreground hover:bg-muted'
                }`}
              >
                <span className="w-10 shrink-0 font-mono text-xs text-muted-foreground">
                  {table.id}
                </span>
                <span className="truncate">{table.name}</span>
                {changed ? (
                  <span className="ml-auto size-1.5 shrink-0 rounded-full bg-primary" />
                ) : null}
              </button>
            )
          })}
        </div>
      </aside>

      <section className="min-h-0 flex-1 overflow-y-auto">
        {current ? (
          <TableEditor
            key={current.id}
            catalog={catalog}
            table={current}
            tokens={tokens}
            changed={overrides.has(current.id)}
            onChange={(next) => {
              const baseline = serializeTreasureList(parseTreasureList(current.rawValue))
              if (serializeTreasureList(next) === baseline) {
                dispatch({ type: 'table/reset', id: current.id })
                return
              }
              dispatch({ type: 'table/tokens', id: current.id, tokens: next })
            }}
            onReset={() => dispatch({ type: 'table/reset', id: current.id })}
          />
        ) : (
          <p className="p-8 text-sm text-muted-foreground">左侧选一张掉落表。</p>
        )}
      </section>
    </>
  )
}
